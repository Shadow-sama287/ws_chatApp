import MessageList from "./MessageList";
import ChatInput from "./ChatInput";

interface Props {
    messages: any[];
    onSendMessage: (msg: string) => void;
    currentRoom: string | null;
}

function ChatWindow({ messages, onSendMessage, currentRoom }: Props) {
    if (!currentRoom) {
        return (
            <div className="flex flex-col h-full bg-slate-950 items-center justify-center text-slate-500 animate-slide-up">
                <div className="text-6xl mb-4 opacity-30 tracking-widest text-violet-500">
                    {"< />"}
                </div>
                <h2 className="text-xl font-semibold mb-2 text-slate-300">
                    Welcome to the ChatApp
                </h2>
                <p className="text-sm">Join a room from the sidebar to chat.</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full bg-slate-950/80">
            <MessageList messages={messages} />
            <ChatInput onSendMessage={onSendMessage} disabled={false} />
        </div>
    )
}

export default ChatWindow;