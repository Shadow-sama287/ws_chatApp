import { useRef, useState } from 'react'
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

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [currentRoom, setCurrentRoom] = useState<string | null>(null);
  const [members, setMembers] = useState<string[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [showModal, setShowModal] = useState(true); // true = open on first load

  const wsRef = useRef<WebSocket | null>(null);

  const myUsernameRef = useRef<string>("");

  function joinRoom(roomId: string, username: string) {
    if (wsRef.current) wsRef.current.close();

    setMessages([]);
    setCurrentRoom(roomId);
    myUsernameRef.current = username;

    setRooms((prev) => {
      return prev.find((r) => r.id === roomId) ? prev : [...prev, { id: roomId, name: roomId }]
    });

    const wsUrl = import.meta.env.VITE_WS_URL || "ws://localhost:8080";
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      ws.send(
        JSON.stringify({
          type: "join",
          payload: { roomId, username }
        })
      );
    };

    ws.onclose = () => setIsConnected(false);

    ws.onmessage = (e) => {
      const data = JSON.parse(e.data);

      if (data.type === "chat") {
        setMessages((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            text: data.payload.message,
            sender: data.payload.sender,
            timestamp: Date.now(),
            isMe: data.payload.sender === myUsernameRef.current,
            isSystem: false,
          },
        ]);
      }

      if (data.type === "system") {
        setMessages((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            text: data.payload.message,
            sender: "system",
            timestamp: Date.now(),
            isMe: false,
            isSystem: true,
          },
        ]);
      }

      if (data.type === "members") {
        setMembers(data.payload.members);
      }
    };

    setShowModal(false);
  }

  function sendMessage(text: string) {
    if (!wsRef.current) return;
    wsRef.current.send(
      JSON.stringify({
        type: "chat",
        payload: { message: text }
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

      onSendMessage={sendMessage}

      onSelectRoom={(roomId: string) => joinRoom(roomId, myUsernameRef.current)}

      onOpenModal={() => setShowModal(true)}
      onCloseModal={() => setShowModal(false)}
      onJoinRoom={joinRoom}
    />
  )
}

export default App
