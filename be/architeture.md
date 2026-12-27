# WS-ChatApp — Architecture Reference

> A real-time, multi-room chat application built with a raw WebSocket server (Node.js + TypeScript) and a React + Tailwind CSS frontend.

---

## 1. High-Level Overview

```
┌──────────────────────────────────────────────┐
│                  Browser (FE)                │
│  React + Vite + Tailwind CSS (port 5173)     │
│                                              │
│   App.tsx  ──── manages WebSocket lifecycle  │
│      │                                       │
│      └──► ws://localhost:8080 ◄──────────┐   │
└─────────────────────────────────────────-│───┘
                                           │
┌──────────────────────────────────────────│───┐
│                  Server (BE)             │   │
│  Node.js + ws library (port 8080)        │   │
│                                          │   │
│   WebSocketServer                        │   │
│      │                                   │   │
│      ├── allSockets[]  (in-memory store) │   │
│      ├── on('message') → join / chat     │   │
│      └── on('close')  → cleanup          │   │
└──────────────────────────────────────────────┘
```

- **No HTTP layer is used for messaging** — all real-time communication goes purely over WebSocket frames.
- **No database** — room and user state lives entirely in the server's `allSockets` array (in-memory).
- **Rooms are implicit** — a room is created the moment the first user joins a room ID string.

---

## 2. Project Structure

```
ws-chatapp/
├── be/                          ← Backend (Node.js WebSocket server)
│   ├── src/
│   │   └── index.ts             ← Single-file server: all WS handling
│   ├── dist/                    ← TypeScript compiled output
│   ├── package.json
│   ├── tsconfig.json
│   └── architeture.md           ← (you are here)
│
└── fe/                          ← Frontend (React + Vite)
    ├── src/
    │   ├── main.tsx             ← React entry point
    │   ├── App.tsx              ← Root: state + WS lifecycle
    │   ├── index.css            ← Design tokens + global reset + Tailwind
    │   ├── pages/
    │   │   └── ChatPage.tsx     ← Layout assembly page
    │   └── components/
    │       ├── Layout/
    │       │   └── MainLayout.tsx
    │       ├── Header/
    │       │   └── Header.tsx
    │       ├── Sidebar/
    │       │   ├── Sidebar.tsx
    │       │   ├── RoomList.tsx
    │       │   └── RoomItem.tsx
    │       ├── ChatWindow/
    │       │   ├── ChatWindow.tsx
    │       │   ├── MessageList.tsx
    │       │   ├── Message.tsx
    │       │   └── ChatInput.tsx
    │       └── Modal/
    │           └── JoinRoomModal.tsx
    ├── index.html
    ├── vite.config.ts
    └── package.json
```

---

## 3. Backend (`be/src/index.ts`)

### 3.1 Tech Stack

| Package        | Role                                             |
| -------------- | ------------------------------------------------ |
| `ws`           | Bare WebSocket server (RFC 6455)                 |
| `typescript`   | Type safety                                      |
| `tsc --watch`  | Live TypeScript compilation                      |
| `node --watch` | Live server restart on dist changes              |
| `concurrently` | Run both watchers in parallel with `npm run dev` |

### 3.2 Data Model

```ts
interface User {
  socket: WebSocket; // the live WS connection handle
  room: string; // current room ID (e.g. "lobby")
  username: string; // display name chosen by the user
}

let allSockets: User[] = []; // the only "database"
```

`allSockets` is a flat array. There is no `Room` class — a room is just a shared string. All operations that involve a room loop-and-filter this array.

### 3.3 Message Protocol

#### Client → Server

| `type`   | Payload fields       | When sent                             |
| -------- | -------------------- | ------------------------------------- |
| `"join"` | `roomId`, `username` | When user submits the Join Room modal |
| `"chat"` | `message`            | When user submits the chat input      |

#### Server → Client (broadcast)

| `type`      | Payload fields       | Who receives it                                       |
| ----------- | -------------------- | ----------------------------------------------------- |
| `"chat"`    | `message`, `sender`  | All users in the same room                            |
| `"system"`  | `message`            | All users in the same room (join/leave notifications) |
| `"members"` | `members` (string[]) | All users in the same room (member list refresh)      |

### 3.4 Event Flow

```
Client connects
    └──► ws.on('connection')  →  userCount++

Client sends { type: "join", payload: { roomId, username } }
    ├── Remove socket from any previous room
    ├── If user was in a previous room:
    │       boradcastSystem(prevRoom, "<name> left the room")
    │       broadCastMembers(prevRoom)
    ├── Push { socket, room: roomId, username } to allSockets
    ├── boradcastSystem(roomId, "<name> joined the room")
    └── broadCastMembers(roomId)

Client sends { type: "chat", payload: { message } }
    ├── Lookup sender in allSockets by socket reference
    └── Broadcast { type: "chat", payload: { message, sender } }
            to ALL users where user.room === currentUser.room

Client disconnects
    ├── Remove user from allSockets
    ├── boradcastSystem(room, "<name> left the room")
    ├── broadCastMembers(room)
    └── userCount--
```

### 3.5 Helper Functions

| Function               | Purpose                                                         |
| ---------------------- | --------------------------------------------------------------- |
| `getUsersInRoom(id)`   | Returns `string[]` of usernames in a room                       |
| `broadCastMembers(id)` | Sends `"members"` frame to everyone in the room                 |
| `boradcastSystem(id)`  | Sends `"system"` frame (join/leave notices) to everyone in room |

> **Note:** `boradcastSystem` is a typo in the source — it's `broadcast` with a transposed `a` and `o`. Kept as-is for now.

---

## 4. Frontend (`fe/`)

### 4.1 Tech Stack

| Package               | Role                                               |
| --------------------- | -------------------------------------------------- |
| `react` + `react-dom` | UI framework                                       |
| `vite`                | Dev server + bundler                               |
| `tailwindcss v4`      | Utility-first CSS (via `@tailwindcss/vite` plugin) |
| `typescript`          | Type safety                                        |

### 4.2 Design System (`src/index.css`)

All colour and spacing tokens are defined as **CSS custom properties** on `:root`. Tailwind classes reference them using the arbitrary value syntax `bg-(--token)`.

```
Token            Value       Use
──────────────────────────────────────────────
--bg-page        #0a0a0a     Full page background
--bg-card        #111111     Main chat container background
--bg-panel       #1c1c1c     Sidebar / header / input bar panels
--border         #2e2e2e     Default border colour
--border-hi      #555555     Focused / highlighted border
--text-main      #e0e0e0     Primary text
--text-muted     #666666     Secondary / label text
--accent-bg      #e0e0e0     Button fill (inverted — light on dark)
--accent-fg      #111111     Button text on accent fill
```

**Typography:** `VT323` (Google Fonts) — an 8-bit arcade/terminal monospace font.

**Animation:** A custom `slideUp` keyframe is registered globally as `.animate-slide-up`, used on new messages and modal entry.

### 4.3 State Architecture

All shared state lives in `App.tsx` and is passed down via props. There is **no global state manager** (no Redux / Zustand / Context).

```
App.tsx  (single source of truth)
│
├── messages      ChatMessage[]          — all messages in current room
├── rooms         Room[]                 — rooms visited this session
├── currentRoom   string | null          — active room ID
├── members       string[]               — users in current room
├── isConnected   boolean                — WS connection status
├── showModal     boolean                — controls JoinRoomModal visibility
│
├── wsRef         useRef<WebSocket>      — live WS connection (not reactive)
├── myUsernameRef useRef<string>         — local username (not reactive)
│
├── joinRoom(roomId, username)           — opens WS, sends join frame, wires events
└── sendMessage(text)                   — sends chat frame on wsRef.current
```

**Why `useRef` for WS and username?**

- `wsRef` avoids stale-closure bugs in `onmessage` / `onclose` callbacks.
- `myUsernameRef` lets `onmessage` compare `sender === me` without re-rendering on every check.

### 4.4 Component Tree

```
App.tsx
└── ChatPage.tsx                        (layout assembly)
    ├── MainLayout.tsx                  (structural grid wrapper)
    │   ├── sidebar slot ──► Sidebar.tsx
    │   │                       ├── RoomList.tsx
    │   │                       │     └── RoomItem.tsx  (×N)
    │   │                       ├── MemberList (inline JSX)
    │   │                       └── "+ JOIN" button
    │   ├── header slot ───► Header.tsx  (room name + connection dot)
    │   └── children slot ─► ChatWindow.tsx
    │                           ├── MessageList.tsx
    │                           │     └── Message.tsx  (×N)
    │                           └── ChatInput.tsx
    └── JoinRoomModal.tsx               (portal-like overlay, z-50)
```

### 4.5 Component Responsibilities

| Component           | Key Responsibility                                                           |
| ------------------- | ---------------------------------------------------------------------------- |
| `App.tsx`           | Owns all state; manages the WebSocket lifecycle                              |
| `ChatPage.tsx`      | Assembles layout slots; passes props through to children                     |
| `MainLayout.tsx`    | Fixed-size container (`680px × 88vh`); provides sidebar/header/body slots    |
| `Header.tsx`        | Displays current room name + `● online / ○ offline` indicator                |
| `Sidebar.tsx`       | Renders room list, member list, and "+ JOIN" button                          |
| `RoomList.tsx`      | Maps `rooms[]` → `<RoomItem>`                                                |
| `RoomItem.tsx`      | Single clickable room entry; highlights the active room                      |
| `ChatWindow.tsx`    | Conditional empty-state or message area; composes MessageList + ChatInput    |
| `MessageList.tsx`   | Scrollable list; auto-scrolls to bottom on new messages via `useRef`         |
| `Message.tsx`       | Single message bubble; handles `isMe` alignment and `isSystem` inline notice |
| `ChatInput.tsx`     | Controlled input + form; calls `onSendMessage` and clears itself             |
| `JoinRoomModal.tsx` | Overlay form for entering username + room ID; fires `onJoinRoom`             |

### 4.6 Data Flow for Sending a Message

```
User types in ChatInput → submits form
    │
    ▼
ChatInput.onSendMessage(text)
    │  (prop callback)
    ▼
App.sendMessage(text)
    │  wsRef.current.send({ type:"chat", payload:{ message:text } })
    ▼
[Network — WebSocket frame to server]
    │
    ▼
Server broadcasts { type:"chat", payload:{ message, sender } }
    to every socket in the same room, including the original sender
    │
    ▼
App.ws.onmessage → setMessages([...prev, newMsg])
    where  isMe = (sender === myUsernameRef.current)
    │
    ▼
MessageList re-renders → Message bubble appears (right-aligned if isMe)
```

---

## 5. Running Locally

### Backend

```bash
cd be
npm install
npm run dev          # tsc --watch + node --watch dist/index.js
```

Server starts on **ws://localhost:8080**.

### Frontend

```bash
cd fe
npm install
npm run dev          # vite dev server
```

Frontend starts on **http://localhost:5173**.

---

## 6. Key Design Decisions

| Decision                                  | Rationale                                                                                                                                   |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Single `index.ts` for the entire backend  | This is a learning/portfolio project; no need to split into routes, controllers, etc.                                                       |
| In-memory `allSockets[]` array            | No persistence required; keeps setup zero-dependency (no Redis, no DB)                                                                      |
| All state in `App.tsx` (no context/store) | Small enough that prop-drilling is fine; keeps the component graph explicit and easy to trace                                               |
| `useRef` for WebSocket and username       | Avoids stale closures in async WS callbacks without triggering unnecessary re-renders                                                       |
| Server echoes chat back to sender         | Simplifes the "is this my own message?" logic — sender client also receives the broadcast and marks it `isMe: true` via username comparison |
| CSS custom properties + Tailwind v4       | Design tokens stay in one place (`index.css`); Tailwind is used for layout/spacing utilities                                                |
| `VT323` font                              | Gives the app an 8-bit aesthetic; consistent with the retro/arcade theme                                                                    |
