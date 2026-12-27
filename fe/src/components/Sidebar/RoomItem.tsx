interface RoomItemProps {
    roomId: string;
    roomName: string;
    isActive: boolean;
    onSelect: (roomId: string) => void;
}

function RoomItem({ roomId, roomName, isActive, onSelect }: RoomItemProps) {
    return (
        <div
            onClick={() => onSelect(roomId)}
            className={`flex items-center gap-2 px-2 py-2 cursor-pointer text-sm transition-colors
                ${isActive
                    ? "bg-[var(--border)] text-[var(--text-main)] border-l-2 border-[var(--border-hi)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--border)]"
                }
            `}
        >
            <span className="text-[var(--text-muted)]">#</span>
            <span className="tracking-wide">{roomName}</span>
        </div>
    );
}

export default RoomItem;
