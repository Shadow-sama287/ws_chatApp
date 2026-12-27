import { useEffect, useRef, useState } from 'react'
import ChatPage from './pages/ChatPage';

export interface ChatMessage {
  id: string;
  text: string;
  sender: string;
  timestamp: number;
  isMe: boolean;
  isSystem: boolean;
}

export interface Room {
  id: string;
  name: string;
}

const MAX_MESSAGES = 300;

function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

function resolveWsUrl(): { url: string | null; error: string | null } {
  const configured = (import.meta.env.VITE_WS_URL as string | undefined)?.trim();

  if (!configured) {
    if (import.meta.env.DEV) {
      return { url: "ws://localhost:8080", error: null };
    }
    return {
      url: null,
      error: "WebSocket server URL (VITE_WS_URL) is not configured for production.",
    };
  }

  let normalized = configured;
  if (normalized.startsWith("https://")) {
    normalized = "wss://" + normalized.slice("https://".length);
  } else if (normalized.startsWith("http://")) {
    normalized = "ws://" + normalized.slice("http://".length);
  }

  if (
    typeof window !== "undefined" &&
    window.location.protocol === "https:" &&
    normalized.startsWith("ws://")
  ) {
    normalized = "wss://" + normalized.slice("ws://".length);
  }

  if (!normalized.startsWith("ws://") && !normalized.startsWith("wss://")) {
    return {
      url: null,
      error: `Invalid WebSocket URL: "${configured}". Must start with ws:// or wss://.`,
    };
  }

  return { url: normalized, error: null };
}

function appendCapped(prev: ChatMessage[], next: ChatMessage): ChatMessage[] {
  const updated = [...prev, next];
  return updated.length > MAX_MESSAGES ? updated.slice(-MAX_MESSAGES) : updated;
}

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [currentRoom, setCurrentRoom] = useState<string | null>(null);
  const [members, setMembers] = useState<string[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [showModal, setShowModal] = useState(true); // true = open on first load
  const [error, setError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const myUsernameRef = useRef<string>("");
  const myUserIdRef = useRef<string | null>(null);
  const pendingRoomRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, []);

  function joinRoom(roomId: string, username: string) {
    const cleanRoomId = roomId.trim();
    const cleanUsername = username.trim();
    if (!cleanRoomId || !cleanUsername) return;

    // Already connected and in this exact room with the same username
    if (
      wsRef.current &&
      wsRef.current.readyState === WebSocket.OPEN &&
      currentRoom === cleanRoomId &&
      myUsernameRef.current === cleanUsername
    ) {
      setShowModal(false);
      setError(null);
      return;
    }

    setError(null);
    pendingRoomRef.current = cleanRoomId;
    myUsernameRef.current = cleanUsername;

    // Reuse the existing open WebSocket to avoid close/reopen race conditions
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: "join",
          payload: { roomId: cleanRoomId, username: cleanUsername }
        })
      );
      return;
    }

    const { url: wsUrl, error: urlError } = resolveWsUrl();
    if (!wsUrl) {
      setError(urlError || "Unable to resolve WebSocket URL.");
      setIsConnected(false);
      return;
    }

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    setMessages([]);
    setMembers([]);
    setIsConnected(false);
    myUserIdRef.current = null;

    let ws: WebSocket;
    try {
      ws = new WebSocket(wsUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to create WebSocket connection.";
      setError(msg);
      setIsConnected(false);
      return;
    }

    wsRef.current = ws;

    ws.onopen = () => {
      if (wsRef.current !== ws) return;
      setIsConnected(true);
      setError(null);
      ws.send(
        JSON.stringify({
          type: "join",
          payload: { roomId: cleanRoomId, username: cleanUsername }
        })
      );
    };

    ws.onerror = () => {
      if (wsRef.current !== ws) return;
      setError("Connection error. Could not reach the chat server.");
    };

    ws.onclose = () => {
      if (wsRef.current !== ws) return;
      setIsConnected(false);
    };

    ws.onmessage = (e) => {
      if (wsRef.current !== ws) return;

      let data: unknown;
      try {
        data = JSON.parse(typeof e.data === "string" ? e.data : "");
      } catch {
        return;
      }

      if (typeof data !== "object" || data === null) return;
      const msg = data as { type?: unknown; payload?: Record<string, unknown> };
      const payload =
        typeof msg.payload === "object" && msg.payload !== null
          ? msg.payload
          : null;

      if (msg.type === "welcome" && payload) {
        if (typeof payload.userId === "string") {
          myUserIdRef.current = payload.userId;
        }
        const joinedRoom =
          typeof payload.roomId === "string"
            ? payload.roomId
            : pendingRoomRef.current;
        setMessages([]);
        setMembers([]);
        if (joinedRoom) {
          setCurrentRoom(joinedRoom);
          setRooms((prev) =>
            prev.find((r) => r.id === joinedRoom)
              ? prev
              : [...prev, { id: joinedRoom, name: joinedRoom }]
          );
        }
        setError(null);
        setShowModal(false);
        return;
      }

      if (msg.type === "chat" && payload) {
        const text = payload.message;
        const sender = payload.sender;
        const senderId = payload.senderId;
        if (typeof text !== "string" || typeof sender !== "string") return;

        const id = generateId();
        const isMe =
          typeof senderId === "string" && myUserIdRef.current
            ? senderId === myUserIdRef.current
            : sender === myUsernameRef.current;

        setMessages((prev) =>
          appendCapped(prev, {
            id,
            text,
            sender,
            timestamp: Date.now(),
            isMe,
            isSystem: false,
          })
        );
        return;
      }

      if (msg.type === "system" && payload) {
        const text = payload.message;
        if (typeof text !== "string") return;

        const id = generateId();
        setMessages((prev) =>
          appendCapped(prev, {
            id,
            text,
            sender: "system",
            timestamp: Date.now(),
            isMe: false,
            isSystem: true,
          })
        );
        return;
      }

      if (msg.type === "members" && payload) {
        if (!Array.isArray(payload.members)) return;
        const validMembers = payload.members.filter(
          (m): m is string => typeof m === "string"
        );
        setMembers(validMembers);
        return;
      }

      if (msg.type === "error" && payload) {
        const errMsg =
          typeof payload.message === "string"
            ? payload.message
            : "Server returned an error.";
        setError(errMsg);
        if (payload.code === "USERNAME_TAKEN") {
          setShowModal(true);
        }
      }
    };
  }

  function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean) return;
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      setError("Not connected to the server.");
      return;
    }
    wsRef.current.send(
      JSON.stringify({
        type: "chat",
        payload: { message: clean }
      })
    );
  }

  return (
    <ChatPage
      messages={messages}
      rooms={rooms}
      currentRoom={currentRoom}
      members={members}
      isConnected={isConnected}
      showModal={showModal}
      error={error}
      onDismissError={() => setError(null)}
      onSendMessage={sendMessage}
      onSelectRoom={(roomId: string) => joinRoom(roomId, myUsernameRef.current)}
      onOpenModal={() => setShowModal(true)}
      onCloseModal={() => setShowModal(false)}
      onJoinRoom={joinRoom}
    />
  )
}

export default App
