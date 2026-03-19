import { useState } from "react";

interface ChatInputProps {
    onSendMessage: (text: string) => void;
    disabled: boolean;
}

function ChatInput({ onSendMessage, disabled }: ChatInputProps) {
    const [inputValue, setInputValue] = useState<string>("");

    return (
        <div className="p-4 border-t border-white/10 bg-white/5 backdrop-blur-md">

            <form onSubmit={(e) => {
                e.preventDefault();
                if (!inputValue.trim()) return;
                onSendMessage(inputValue.trim());
                setInputValue("");
            }}
                className="flex gap-3 items-center">
                <input type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    disabled={disabled}
                    placeholder={disabled ? "Join a room first..." : "Type your message..."}
                    className="flex-1 px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-slate-200 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed" />

                <button type="submit"
                    disabled={disabled || !inputValue.trim()}
                    className="px-6 py-3 rounded-xl font-semibold text-sm bg-linear-to-r from-violet-600 to-blue-500 text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 disabled:cursor-not-allowed shrink-0">
                    Send
                </button>
            </form>
        </div>
    );
}

export default ChatInput;