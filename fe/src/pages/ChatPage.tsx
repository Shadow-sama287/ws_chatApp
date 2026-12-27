import { useState } from "react";
import type { ChatMessage, Room } from "../App";
import MainLayout from "../components/Layout/MainLayout";
import Header from "../components/Header/Header";
import Sidebar from "../components/Sidebar/Sidebar";
import ChatWindow from "../components/ChatWindow/ChatWindow";
import JoinRoomModal from "../components/Modal/JoinRoomModal";

interface ChatPageProps {
    messages: ChatMessage[];
    rooms: Room[];
    currentRoom: string | null;
    members: string[];
    isConnected: boolean;
    showModal: boolean;
    error: string | null;
    onDismissError: () => void;
    onSendMessage: (text: string) => void;
    onSelectRoom: (roomId: string) => void;
    onOpenModal: () => void;
    onCloseModal: () => void;
    onJoinRoom: (roomId: string, username: string) => void;
}

function ChatPage(props: ChatPageProps) {

    // ── Sidebar open/close state (used on mobile only) ──
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <>
            <MainLayout
                isSidebarOpen={isSidebarOpen}
                onCloseSidebar={() => setIsSidebarOpen(false)}

                sidebar={
                    <Sidebar
                        rooms={props.rooms}
                        currentRoom={props.currentRoom}
                        members={props.members}
                        onSelectRoom={(id: string) => {
                            props.onSelectRoom(id);
                            setIsSidebarOpen(false); // auto-close on mobile after picking a room
                        }}
                        onOpenModal={() => {
                            props.onOpenModal();
                            setIsSidebarOpen(false); // auto-close when opening the join modal
                        }}
                    />
                }

                header={
                    <Header
                        isConnected={props.isConnected}
                        currentRoom={props.currentRoom}
                        onToggleSidebar={() => setIsSidebarOpen(prev => !prev)}
                    />
                }
            >
                <ChatWindow
                    messages={props.messages}
                    onSendMessage={props.onSendMessage}
                    currentRoom={props.currentRoom}
                    isConnected={props.isConnected}
                    error={props.showModal ? null : props.error}
                    onDismissError={props.onDismissError}
                />
            </MainLayout>

            <JoinRoomModal
                isOpen={props.showModal}
                error={props.error}
                onClose={props.onCloseModal}
                onJoinRoom={props.onJoinRoom}
            />
        </>
    );
}

export default ChatPage;
