import type { Room } from "../../App";
import RoomList from "./RoomList";

interface Props {
    rooms: Room[];
    currentRoom: string | null;
    members: string[];
    onSelectRoom: (id: string) => void;
    onOpenModal: () => void;
}

function Sidebar({ rooms, currentRoom, members, onSelectRoom, onOpenModal }: Props) {
    return (
        <div className="flex flex-col h-full bg-[var(--bg-panel)]">

            {/* ── App Name / Logo ─────────────────── */}
            <div className="h-[39px] flex items-center pl-2 border-b border-[var(--border)] shrink-0">
                <span className="text-[var(--text-main)] text-lg tracking-[2px]">
                    ArcadeCHAT
                </span>
            </div>

            {/* ── Rooms Section ───────────────────── */}
            <div className="flex-1 overflow-y-auto border-b border-[var(--border)]">
                <div className="px-2 pt-2 pb-1 text-[12px] tracking-[3px] text-[var(--text-muted)] uppercase">
                    Rooms
                </div>
                <div className="pb-2">
                    <RoomList
                        rooms={rooms}
                        currentRoom={currentRoom}
                        onSelectRoom={onSelectRoom}
                    />
                </div>
            </div>

            {/* ── Users Section (only when in a room) */}
            {currentRoom && members.length > 0 && (
                <div className="max-h-[40%] overflow-y-auto border-b border-[var(--border)] shrink-0">
                    <div className="px-2 pt-2 pb-1 text-[12px] tracking-[3px] text-[var(--text-muted)] uppercase">
                        Users — {members.length}
                    </div>
                    <div className="pb-2">
                        {members.map((name, idx) => (
                            <div
                                key={`${name}-${idx}`}
                                className="flex items-center gap-2 px-0.5 text-sm text-[var(--text-main)]"
                            >
                                <span className="text-[var(--text-muted)] text-xs">›</span>
                                <span className="tracking-wide">{name}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ── Join Room Button ─────────────────── */}
            <div className="p-1 shrink-0">
                <button
                    onClick={onOpenModal}
                    className="
                        w-full py-2 px-5
                        border border-[var(--border)]
                        text-[var(--text-muted)] text-xs tracking-[2px] uppercase
                        hover:border-[var(--border-hi)] hover:text-[var(--text-main)]
                        transition-colors cursor-pointer
                    "
                >
                    + Join Another Room
                </button>
            </div>

        </div>
    );
}

export default Sidebar;
