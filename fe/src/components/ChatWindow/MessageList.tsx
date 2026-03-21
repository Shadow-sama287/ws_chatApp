import { useRef, useEffect } from "react";
import Message from "./Message";

interface ChatMessage {
    id: string;
    text: string;
    sender: string;
    timestamp: number;
    isMe: boolean;
    isSystem: boolean;
}

interface Props {
    messages: ChatMessage[];
}

function MessageList({ messages }: Props) {
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(
        () => bottomRef.current?.scrollIntoView({ behavior: "smooth" }),
        [messages]
    );

    return (
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-1">
            {messages.map((msg) => (
                <Message key={msg.id} {...msg} />
            ))}
            <div ref={bottomRef}></div>
        </div>
    )
}

export default MessageList;