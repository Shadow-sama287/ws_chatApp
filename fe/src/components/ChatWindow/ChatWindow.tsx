import type { ChatMessage } from "../../App";
import MessageList from "./MessageList";
import ChatInput from "./ChatInput";

interface Props {
    messages: ChatMessage[];
    onSendMessage: (msg: string) => void;
    currentRoom: string | null;
    isConnected: boolean;
    error: string | null;
    onDismissError: () => void;
}

function ChatWindow({ messages, onSendMessage, currentRoom, isConnected, error, onDismissError }: Props) {
    const errorBanner = error ? (
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 py-2 bg-red-950/80 border-b border-red-800/70 text-red-200 text-xs tracking-wide">
            <span className="break-words">{error}</span>
            <button
                type="button"
                onClick={onDismissError}
                className="shrink-0 text-red-300 hover:text-white cursor-pointer"
                aria-label="Dismiss error"
            >
                ✕
            </button>
        </div>
    ) : null;

    if (!currentRoom) {
        return (
            <div className="flex flex-col h-full bg-[var(--bg-card)]">
                {errorBanner}
                <div className="flex-1 flex flex-col items-center justify-center text-[var(--text-muted)] animate-slide-up">
                    <div className="text-6xl mb-4 opacity-40 tracking-widest text-[var(--text-main)]">
                        {"< />"}
                    </div>
                    <h2 className="text-xl font-semibold mb-2 text-[var(--text-main)]">
                        Welcome to ArcadeCHAT
                    </h2>
                    <p className="text-sm">Join a room from the sidebar to chat.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full bg-[var(--bg-card)]">
            {errorBanner}
            <MessageList messages={messages} />
            <ChatInput onSendMessage={onSendMessage} disabled={!isConnected} />
        </div>
    );
}

export default ChatWindow;
