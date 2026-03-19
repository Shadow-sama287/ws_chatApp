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
            <div className="text-center p-2 text-xs text-slate-500 italic animate-pulse">
                {text}
            </div>
        )
    };

    const timeString = new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    return (
        <div className={`flex mb-3 items-end animate-slide-up ${isMe ? 'justify-end' : 'justify-start'}`}>

            <div className={`max-w-[80%] px-4 py-2.5 ${isMe ? 'bg-linear-to-br from-violet-600 to-blue-500 text-white rounded-[16px_16px_4px_16px]' : 'bg-white/10 text-slate-200 border border-white/10 rounded-[16px_16px_16px_4px]'}`}>
                {!isMe && <div className="text-[10px] font-bold text-violet-400">{sender}</div>}
                <p className="text-sm leading-snug wrap-break-word m-0">{text}</p>
                <span className="text-[10px] block text-right mt-1 opacity-50">{timeString}</span>
            </div>

        </div>
    )
}

export default Message;