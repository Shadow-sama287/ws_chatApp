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
            className={`flex items-center gap-2 px-2 py-1.5 cursor-pointer text-sm transition-colors
                ${isActive
                    ? "bg-(--border)] text-(--text-main)] border-l-2 border-(--border-hi)]"
                    : "text-(--text-muted)] hover:text-(--text-main)] hover:bg-(--border)]"
                }
            `}
        >
            <span className="text-(--text-muted)]">#</span>
            <span className="tracking-wide">{roomName}</span>
        </div>
    );
}

export default RoomItem;
