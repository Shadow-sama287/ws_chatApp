interface MessageProps {
    text: string;
    sender: string;
    timestamp: number;
    isMe: boolean;
    isSystem: boolean;
}

function Message({ text, sender, timestamp, isMe, isSystem }: MessageProps) {

    if (isSystem) {
        return (
            <div className="text-center py-1 text-[12px] text-[var(--text-muted)] italic">
                — {text} —
            </div>
        );
    }

    const timeString = new Date(timestamp).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
    });

    const bubbleClass = isMe
        ? "bg-[var(--accent-bg)] text-[var(--accent-fg)] border border-[var(--border)]"
        : "bg-[var(--bg-panel)] text-[var(--text-main)] border border-[var(--border)]";

    return (
        <div className={`animate-slide-up flex mb-1 ${isMe ? 'justify-end' : 'justify-start'}`}>

            <div className={`max-w-[75%] px-2 py-0.5 rounded-[3px] text-[15px] leading-snug ${bubbleClass}`}>

                {/* Sender label — only on received messages */}
                {!isMe && (
                    <div className="text-[11px] text-[var(--sender-tag)] tracking-wide">
                        {sender}
                    </div>
                )}

                <p className="m-0 break-words">{text}</p>

                <span className="block text-right text-[11px] opacity-40">
                    {timeString}
                </span>

            </div>
        </div>
    );
}

export default Message;
