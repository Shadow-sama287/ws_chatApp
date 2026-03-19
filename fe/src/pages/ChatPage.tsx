// import type { ChatMessage, Room } from "../types";
import MainLayout from "../components/Layout/MainLayout";
import Header from "../components/Header/Header";
import Sidebar from "../components/Sidebar/Sidebar";
import ChatWindow from "../components/ChatWindow/ChatWindow";
import JoinRoomModal from "../components/Modal/JoinRoomModal";

function ChatPage({ ...props }: any) {
    return (
        <>
            <MainLayout
                sidebar={
                    <Sidebar
                        rooms={props.rooms}
                        currentRoom={props.currentRoom}
                        members={props.members}
                        onSelectRoom={props.onSelectRoom}
                        onOpenModal={props.onOpenModal}
                    />
                }
                header={
                    <Header
                        isConnected={props.isConnected}
                        currentRoom={props.currentRoom}
                    />
                }

            >
                <ChatWindow
                    messages={props.messages}
                    onSendMessage={props.onSendMessage}
                    currentRoom={props.currentRoom}
                />
            </MainLayout>
            <JoinRoomModal
                isOpen={props.showModal}
                onClose={props.onCloseModal}
                onJoinRoom={props.onJoinRoom}
            />
        </>
    );
}

export default ChatPage;