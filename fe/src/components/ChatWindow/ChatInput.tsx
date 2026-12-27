import { useState } from "react";

interface ChatInputProps {
    onSendMessage: (text: string) => void;
    disabled: boolean;
}

function ChatInput({ onSendMessage, disabled }: ChatInputProps) {
    const [inputValue, setInputValue] = useState<string>("");

    return (
        <div className="shrink-0 px-4 py-3 border-t border-[var(--border)] bg-[var(--bg-panel)]">

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    if (disabled || !inputValue.trim()) return;
                    onSendMessage(inputValue.trim());
                    setInputValue("");
                }}
                className="flex gap-2 items-center"
            >
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    disabled={disabled}
                    maxLength={1000}
                    placeholder={disabled ? "connecting..." : "type a message..."}
                    className="
                        flex-1 px-2 py-1
                        bg-[var(--bg-card)]
                        border border-[var(--border)]
                        focus:border-[var(--border-hi)]
                        rounded-[3px]
                        text-[var(--text-main)] text-[15px]
                        outline-none transition-colors
                        disabled:opacity-40 disabled:cursor-not-allowed
                    "
                />

                <button
                    type="submit"
                    disabled={disabled || !inputValue.trim()}
                    className="
                        shrink-0 px-3 py-1
                        bg-[var(--accent-bg)] text-[var(--accent-fg)]
                        rounded-[3px] text-[15px] tracking-widest
                        disabled:opacity-40 disabled:cursor-not-allowed
                        cursor-pointer
                    "
                >
                    SEND
                </button>
            </form>

        </div>
    );
}

export default ChatInput;
