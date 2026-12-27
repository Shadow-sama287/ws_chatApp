# Security Hardening & Bugfix Log (`ws-chatapp`)

This document explains every blank-screen bug, reliability issue, and security vulnerability identified and fixed across the backend (`be/`) and frontend (`fe/`), along with deployment checklist notes before pushing.

---

## 1. Blank-Screen-on-Connect Fixes (Critical)

### 1.1 `crypto.randomUUID()` Inside React State Updaters
- **File:** `fe/src/App.tsx`
- **Root Cause:** `ws.onmessage` invoked `crypto.randomUUID()` *inside* `setMessages((prev) => [...])`. Because React runs functional state updaters during the render phase—and `crypto.randomUUID()` is only available in Secure Contexts (`https://` or `localhost`)—deploying over plain `http://` or opening on an IP/LAN URL threw `TypeError: crypto.randomUUID is not a function` the moment the server sent the initial `"joined the room"` system message. With no Error Boundary, React unmounted the entire tree, leaving a blank screen.
- **Fix:** Added a `generateId()` helper with a safe fallback (`Date.now() + Math.random()`) and moved ID generation *outside* the `setMessages` updater.

### 1.2 Missing React Error Boundary
- **Files:** `fe/src/components/ErrorBoundary.tsx` (new), `fe/src/main.tsx`
- **Root Cause:** Any uncaught render error crashed the entire React root silently into a blank dark page.
- **Fix:** Added an arcade-styled `ErrorBoundary` component wrapping `<App />` in `main.tsx`, displaying a readable error message and a `RELOAD APP` button.

### 1.3 Unvalidated Incoming WebSocket Payloads
- **Files:** `fe/src/App.tsx`, `be/src/index.ts`, `fe/src/components/Sidebar/Sidebar.tsx`
- **Root Cause:**
  - `JSON.parse(e.data)` was unguarded.
  - `setMembers(data.payload.members)` did not verify `Array.isArray(...)`; an undefined or malformed `members` payload crashed `Sidebar.tsx` (`members.length`).
  - Non-string `message` or `sender` values (e.g., an object broadcast by a malicious client) crashed React with `Objects are not valid as a React child`.
- **Fix:**
  - Frontend wraps `JSON.parse` in `try/catch` and validates `typeof === "string"` for `message`/`sender` and `Array.isArray` + string filtering for `members`.
  - Backend strictly validates all incoming payloads before accepting or broadcasting.

### 1.4 Unhandled `new WebSocket(wsUrl)` & Mixed-Content (`https://` → `ws://`)
- **File:** `fe/src/App.tsx`
- **Root Cause:** Defaulting to `"ws://localhost:8080"` or passing an `http(s)://` URL on an `https://` deployment threw a synchronous `DOMException` (`SecurityError` / `SyntaxError`) with no `try/catch` or `ws.onerror` handler.
- **Fix:** Added `resolveWsUrl()` to normalize `http://` → `ws://` and `https://` → `wss://`, automatically upgrade `ws://` → `wss://` when loaded over `https:`, require `VITE_WS_URL` in production builds, wrap `new WebSocket()` in `try/catch`, and surface errors via a visible banner.

### 1.5 Malformed Tailwind CSS v4 Classes & Duplicate Stylesheet Link
- **Files:** `fe/index.html`, `fe/src/components/Modal/JoinRoomModal.tsx`, `fe/src/components/ChatWindow/ChatInput.tsx`, `fe/src/components/Sidebar/RoomItem.tsx`, `fe/src/components/ChatWindow/Message.tsx`
- **Root Cause:**
  - `fe/index.html` had `<link rel="stylesheet" href="src/index.css">` duplicating `import './index.css'` in `main.tsx` with a broken relative path in production builds.
  - Multiple components had stray `]` or invalid `var[...]` syntax (e.g., `bg-(--bg-card)]`, `border-var[(--border)]`, `bg-var[(--accent-bg)]`, `text-var[    (--accent-fg)]`), plus invalid `wrap-words` in `Message.tsx`. Tailwind v4 silently dropped these classes, leaving inputs/buttons unstyled or invisible against `#0a0a0a`.
- **Fix:** Removed the duplicate `<link>` from `index.html`, corrected all CSS variable utilities to valid `bg-[var(--...)]` syntax, and replaced `wrap-words` with `break-words`.

---

## 2. Functional & Reliability Fixes

| Issue | File(s) | Fix |
|---|---|---|
| **Stale `onclose` race condition** when switching rooms | `fe/src/App.tsx` | Guarded all socket event handlers with `if (wsRef.current !== ws) return;`, cleared `members` on room switch, and added `useEffect` unmount cleanup. |
| **`sendMessage` missing `readyState` check** & input not disabled while offline | `fe/src/App.tsx`, `fe/src/pages/ChatPage.tsx`, `fe/src/components/ChatWindow/ChatWindow.tsx` | Checked `wsRef.current.readyState === WebSocket.OPEN` before sending and passed `disabled={!isConnected}` to `ChatInput`. |
| **Unhandled socket errors crashing Node.js** | `be/src/index.ts` | Added `socket.on("error", ...)` and a `safeSend()` helper that verifies `socket.readyState === WebSocket.OPEN`. |
| **Wrong username broadcast on room switch** | `be/src/index.ts` | Extracted `removeUserFromCurrentRoom(socket)` to broadcast `${existing.username} left the room` using the previous username. |
| **PaaS health checks failing on HTTP `/`** | `be/src/index.ts` | Attached `WebSocketServer` (`noServer: true`) to `http.createServer` serving `200 OK` JSON on `/` and `/health`. |
| **Package metadata & unused deps** | `be/package.json` | Fixed `"main": "dist/index.js"`, removed invalid `"module": "type"`, removed unused `express` / `@types/express` / `jsonwebtoken`, moved `typescript` to `devDependencies`, and added `@types/node`. |

---

## 3. Security Hardening

| Vulnerability | Risk | Mitigation Implemented (`be/src/index.ts` & `fe/src/App.tsx`) |
|---|---|---|
| **Malformed JSON / missing fields (Remote DoS)** | Any unauthenticated client could crash the Node process with a single malformed frame. | Wrapped `JSON.parse` in `try/catch`, rejected binary frames, and validated message structure and field types strictly. |
| **Cross-Site WebSocket Hijacking (CSWSH)** | Any third-party website could open a WebSocket to the server. | Added `Origin` allowlist validation during HTTP `upgrade` via the `ALLOWED_ORIGINS` env variable (rejects disallowed origins with `403 Forbidden`). |
| **Username spoofing** | Any client could join with another user's username; `isMe` matched display names only. | Enforced case-insensitive unique usernames per room (`USERNAME_TAKEN` error), assigned each connection a server-generated `userId` (`welcome` event), and attached `senderId` to `chat` broadcasts so the frontend verifies `senderId === myUserIdRef.current`. |
| **Payload amplification / Flood DoS / Memory leaks** | 100 MiB default `maxPayload`, unlimited messages/connections/rooms, and zombie sockets. | Set `maxPayload: 4096` (4 KB), field length caps (`username`/`roomId` ≤ 32, `message` ≤ 1000), per-socket token-bucket rate limiter (5 msg/s, burst 10), global (500) & per-IP (20) connection caps, max rooms cap (200), 30s `ping`/`pong` heartbeat, `Map`/`Set` room storage with empty-room cleanup, and 300-message cap on the frontend. |
| **Log injection & bidi spoofing** | Control chars or Unicode bidi overrides in usernames/messages could forge logs or spoof text. | Added `sanitizeText()` stripping ASCII control chars and Unicode bidi overrides, and switched server logs to structured `JSON.stringify(...)`. |

---

## 4. Deployment Checklist (Before Pushing)

1. **Install updated backend devDependencies** (if `@types/node` is not yet installed locally):
   ```bash
   cd be && npm install && npm run build
   ```
2. **Verify frontend build:**
   ```bash
   cd fe && npm run build
   ```
3. **Set Production Environment Variables:**
   - **Frontend (`fe` hosting, e.g., Vercel/Netlify):**
     - `VITE_WS_URL=wss://your-backend-domain.com`
   - **Backend (`be` hosting, e.g., Render/Railway/Fly):**
     - `NODE_ENV=production`
     - `PORT=8080` (or platform-provided `PORT`)
     - `ALLOWED_ORIGINS=https://your-frontend-domain.com` (comma-separated if multiple)
