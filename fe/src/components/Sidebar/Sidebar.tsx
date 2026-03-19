import RoomList from "./RoomList";

interface Props {
    rooms: any[];
    currentRoom: string | null;
    members: string[];
    onSelectRoom: (id: string) => void;
    onOpenModal: () => void;
}

function Sidebar({ rooms, currentRoom, members, onSelectRoom, onOpenModal }: Props) {
    return (
        <div className="flex flex-col h-full bg-(--bg-panel)]">

            {/* Logo / App Name */}
            <div className="h-[50px] flex items-center gap-2 px-4 border-b border-(--border)]">
                <span className="text-xl">🕹️</span>
                <span className="text-(--text-main)] text-lg tracking-widest">
                    CHAT
                </span>
            </div>

            {/* Room List */}
            <div className="flex-1 overflow-y-auto p-2 border-b border-(--border)]">
                <div className="text-[10px] tracking-[3px] text-(--text-muted)] uppercase px-2 py-2">
                    Rooms
                </div>
                <RoomList
                    rooms={rooms}
                    currentRoom={currentRoom}
                    onSelectRoom={onSelectRoom}
                />
            </div>

            {/* Members List */}
            {currentRoom && members.length > 0 && (
                <div className="max-h-[35%] overflow-y-auto p-2 border-b border-(--border)]">
                    <div className="text-[10px] tracking-[3px] text-(--text-muted)] uppercase px-2 py-2">
                        Users — {members.length}
                    </div>
                    <div>
                        {members.map((name) => (
                            <div
                                key={name}
                                className="flex items-center gap-2 px-2 py-1 text-xs text-(--text-main)]"
                            >
                                <span className="text-(--text-muted)]">›</span>
                                {name}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Join Room Button */}
            <div className="p-3 mt-auto">
                <button
                    onClick={onOpenModal}
                    className="w-full py-2 border border-(--border)] text-(--text-muted)] text-sm tracking-widest hover:border-(--border-hi)] hover:text-(--text-main)] transition-colors cursor-pointer"
                >
                    + JOIN
                </button>
            </div>

        </div>
    );
}

export default Sidebar;
