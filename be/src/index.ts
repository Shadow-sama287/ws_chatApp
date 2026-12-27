import http from "node:http";
import crypto from "node:crypto";
import { WebSocketServer, WebSocket, type RawData } from "ws";

const PORT = parseInt(process.env.PORT || "8080", 10);
const MAX_PAYLOAD_BYTES = 4 * 1024; // 4 KB
const MAX_CONNECTIONS = 500;
const MAX_CONNECTIONS_PER_IP = 20;
const MAX_ROOMS = 200;
const MAX_USERNAME_LEN = 32;
const MAX_ROOM_ID_LEN = 32;
const MAX_MESSAGE_LEN = 1000;
const HEARTBEAT_INTERVAL_MS = 30_000;
const RATE_LIMIT_REFILL_PER_SEC = 5;
const RATE_LIMIT_BURST = 10;

const ALLOWED_ORIGINS: Set<string> | null = process.env.ALLOWED_ORIGINS
    ? new Set(
          process.env.ALLOWED_ORIGINS.split(",")
              .map((o) => o.trim())
              .filter(Boolean)
      )
    : null;

if (!ALLOWED_ORIGINS && process.env.NODE_ENV === "production") {
    console.warn(
        "[SECURITY WARNING] ALLOWED_ORIGINS is not set. Set ALLOWED_ORIGINS=https://your-frontend.com to enforce Origin validation."
    );
}

interface User {
    id: string;
    socket: WebSocket;
    room: string;
    username: string;
}

interface ClientMeta {
    id: string;
    ip: string;
    isAlive: boolean;
    tokens: number;
    lastRefill: number;
}

const clients = new Map<WebSocket, ClientMeta>();
const usersBySocket = new Map<WebSocket, User>();
const rooms = new Map<string, Set<User>>();
const connectionsPerIp = new Map<string, number>();

// Strip ASCII control characters and Unicode bidi override characters
function sanitizeText(input: string): string {
    return input
        .replace(/[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, "")
        .trim();
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function safeSend(socket: WebSocket, data: unknown): void {
    if (socket.readyState !== WebSocket.OPEN) return;
    try {
        socket.send(JSON.stringify(data));
    } catch (err) {
        console.error("Failed to send message to socket:", err);
    }
}

function sendError(socket: WebSocket, message: string, code?: string): void {
    safeSend(socket, {
        type: "error",
        payload: code ? { code, message } : { message },
    });
}

function consumeRateLimit(meta: ClientMeta): boolean {
    const now = Date.now();
    const elapsedSec = (now - meta.lastRefill) / 1000;
    meta.tokens = Math.min(
        RATE_LIMIT_BURST,
        meta.tokens + elapsedSec * RATE_LIMIT_REFILL_PER_SEC
    );
    meta.lastRefill = now;

    if (meta.tokens < 1) {
        return false;
    }
    meta.tokens -= 1;
    return true;
}

function getUsersInRoom(roomId: string): string[] {
    const roomSet = rooms.get(roomId);
    if (!roomSet) return [];
    return Array.from(roomSet, (u) => u.username);
}

function broadcastToRoom(roomId: string, data: unknown): void {
    const roomSet = rooms.get(roomId);
    if (!roomSet) return;
    const serialized = JSON.stringify(data);
    for (const user of roomSet) {
        if (user.socket.readyState === WebSocket.OPEN) {
            try {
                user.socket.send(serialized);
            } catch (err) {
                console.error("Broadcast send error:", err);
            }
        }
    }
}

function broadcastMembers(roomId: string): void {
    const members = getUsersInRoom(roomId);
    broadcastToRoom(roomId, {
        type: "members",
        payload: { members },
    });
}

function broadcastSystem(roomId: string, text: string): void {
    broadcastToRoom(roomId, {
        type: "system",
        payload: { message: text },
    });
}

function removeUserFromCurrentRoom(socket: WebSocket): User | undefined {
    const existing = usersBySocket.get(socket);
    if (!existing) return undefined;

    usersBySocket.delete(socket);
    const roomSet = rooms.get(existing.room);
    if (roomSet) {
        roomSet.delete(existing);
        if (roomSet.size === 0) {
            rooms.delete(existing.room);
        } else {
            broadcastSystem(existing.room, `${existing.username} left the room`);
            broadcastMembers(existing.room);
        }
    }
    return existing;
}

function getClientIp(req: http.IncomingMessage): string {
    const forwarded = req.headers["x-forwarded-for"];
    if (typeof forwarded === "string" && forwarded.length > 0) {
        return forwarded.split(",")[0]?.trim() || "unknown";
    }
    return req.socket.remoteAddress || "unknown";
}

// HTTP server with / and /health endpoints for PaaS health checks
const server = http.createServer((req, res) => {
    if (req.url === "/health" || req.url === "/") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ status: "ok", connections: clients.size }));
        return;
    }
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Not found" }));
});

const wss = new WebSocketServer({
    noServer: true,
    maxPayload: MAX_PAYLOAD_BYTES,
});

server.on("upgrade", (req, socket, head) => {
    // Origin validation (CSWSH protection)
    if (ALLOWED_ORIGINS) {
        const origin = req.headers.origin;
        if (!origin || !ALLOWED_ORIGINS.has(origin)) {
            socket.write("HTTP/1.1 403 Forbidden\r\n\r\n");
            socket.destroy();
            return;
        }
    }

    // Global connection cap
    if (clients.size >= MAX_CONNECTIONS) {
        socket.write("HTTP/1.1 503 Service Unavailable\r\n\r\n");
        socket.destroy();
        return;
    }

    // Per-IP connection cap
    const ip = getClientIp(req);
    const currentIpCount = connectionsPerIp.get(ip) ?? 0;
    if (currentIpCount >= MAX_CONNECTIONS_PER_IP) {
        socket.write("HTTP/1.1 429 Too Many Requests\r\n\r\n");
        socket.destroy();
        return;
    }

    wss.handleUpgrade(req, socket, head, (ws) => {
        wss.emit("connection", ws, req);
    });
});

wss.on("connection", (socket: WebSocket, req: http.IncomingMessage) => {
    const ip = getClientIp(req);
    connectionsPerIp.set(ip, (connectionsPerIp.get(ip) ?? 0) + 1);

    const meta: ClientMeta = {
        id: crypto.randomUUID(),
        ip,
        isAlive: true,
        tokens: RATE_LIMIT_BURST,
        lastRefill: Date.now(),
    };
    clients.set(socket, meta);

    console.log(JSON.stringify({ event: "connect", activeConnections: clients.size }));

    socket.on("pong", () => {
        meta.isAlive = true;
    });

    socket.on("error", (err) => {
        console.error("WebSocket client error:", err.message);
    });

    socket.on("message", (rawMessage: RawData, isBinary: boolean) => {
        if (isBinary) {
            sendError(socket, "Binary messages are not supported.");
            return;
        }

        if (!consumeRateLimit(meta)) {
            sendError(socket, "Rate limit exceeded. Please slow down.", "RATE_LIMITED");
            return;
        }

        let parsedMessage: unknown;
        try {
            parsedMessage = JSON.parse(rawMessage.toString("utf8"));
        } catch {
            sendError(socket, "Invalid JSON payload.", "INVALID_JSON");
            return;
        }

        if (!isPlainObject(parsedMessage) || typeof parsedMessage.type !== "string") {
            sendError(socket, "Malformed message structure.", "INVALID_MESSAGE");
            return;
        }

        const { type, payload } = parsedMessage;

        // ── JOIN ──────────────────────────────────────────────
        if (type === "join") {
            if (
                !isPlainObject(payload) ||
                typeof payload.roomId !== "string" ||
                typeof payload.username !== "string"
            ) {
                sendError(socket, "Invalid join payload.", "INVALID_JOIN");
                return;
            }

            const roomId = sanitizeText(payload.roomId);
            const username = sanitizeText(payload.username);

            if (roomId.length === 0 || roomId.length > MAX_ROOM_ID_LEN) {
                sendError(
                    socket,
                    `Room ID must be 1–${MAX_ROOM_ID_LEN} characters.`,
                    "INVALID_ROOM"
                );
                return;
            }

            if (username.length === 0 || username.length > MAX_USERNAME_LEN) {
                sendError(
                    socket,
                    `Username must be 1–${MAX_USERNAME_LEN} characters.`,
                    "INVALID_USERNAME"
                );
                return;
            }

            // Enforce room cap when creating a brand-new room
            if (!rooms.has(roomId) && rooms.size >= MAX_ROOMS) {
                sendError(socket, "Maximum number of active rooms reached.", "MAX_ROOMS");
                return;
            }

            // Enforce unique username within the target room (case-insensitive)
            const targetRoom = rooms.get(roomId);
            if (targetRoom) {
                const lowerName = username.toLowerCase();
                for (const member of targetRoom) {
                    if (
                        member.socket !== socket &&
                        member.username.toLowerCase() === lowerName
                    ) {
                        sendError(
                            socket,
                            `Username "${username}" is already taken in #${roomId}.`,
                            "USERNAME_TAKEN"
                        );
                        return;
                    }
                }
            }

            // Remove from previous room using the previous username
            removeUserFromCurrentRoom(socket);

            const newUser: User = {
                id: meta.id,
                socket,
                room: roomId,
                username,
            };

            let roomSet = rooms.get(roomId);
            if (!roomSet) {
                roomSet = new Set<User>();
                rooms.set(roomId, roomSet);
            }
            roomSet.add(newUser);
            usersBySocket.set(socket, newUser);

            console.log(
                JSON.stringify({ event: "join", userId: meta.id, roomId, username })
            );

            // Confirm join and deliver server-assigned userId
            safeSend(socket, {
                type: "welcome",
                payload: { userId: meta.id, roomId, username },
            });

            broadcastSystem(roomId, `${username} joined the room`);
            broadcastMembers(roomId);
            return;
        }

        // ── CHAT ──────────────────────────────────────────────
        if (type === "chat") {
            const currentUser = usersBySocket.get(socket);
            if (!currentUser) {
                sendError(socket, "Join a room before sending messages.", "NOT_IN_ROOM");
                return;
            }

            if (!isPlainObject(payload) || typeof payload.message !== "string") {
                sendError(socket, "Invalid chat message.", "INVALID_CHAT");
                return;
            }

            const cleanMessage = sanitizeText(payload.message);
            if (cleanMessage.length === 0 || cleanMessage.length > MAX_MESSAGE_LEN) {
                sendError(
                    socket,
                    `Message must be 1–${MAX_MESSAGE_LEN} characters.`,
                    "INVALID_MESSAGE_LENGTH"
                );
                return;
            }

            broadcastToRoom(currentUser.room, {
                type: "chat",
                payload: {
                    message: cleanMessage,
                    sender: currentUser.username,
                    senderId: currentUser.id,
                },
            });
            return;
        }

        sendError(socket, "Unknown message type.", "UNKNOWN_TYPE");
    });

    socket.on("close", () => {
        const user = removeUserFromCurrentRoom(socket);
        clients.delete(socket);

        const ipCount = (connectionsPerIp.get(ip) ?? 1) - 1;
        if (ipCount <= 0) {
            connectionsPerIp.delete(ip);
        } else {
            connectionsPerIp.set(ip, ipCount);
        }

        console.log(
            JSON.stringify({
                event: "disconnect",
                userId: meta.id,
                roomId: user?.room ?? null,
                activeConnections: clients.size,
            })
        );
    });
});

// Heartbeat interval to terminate half-open / zombie connections
const heartbeatTimer = setInterval(() => {
    for (const [socket, meta] of clients.entries()) {
        if (!meta.isAlive) {
            socket.terminate();
            continue;
        }
        meta.isAlive = false;
        try {
            socket.ping();
        } catch {
            socket.terminate();
        }
    }
}, HEARTBEAT_INTERVAL_MS);

wss.on("close", () => {
    clearInterval(heartbeatTimer);
});

server.listen(PORT, () => {
    console.log(`WebSocket server running on port ${PORT}`);
});
