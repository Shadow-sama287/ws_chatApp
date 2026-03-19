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
        <div className="flex flex-col h-full bg-slate-900 border-r border-white/10">
            <div className="h-[60px] flex items-center gap-2 px-5 border-b border-white/10">
                <span className="text-2xl">⚡</span>
                <span className="font-bold text-transparent bg-clip-text bg-linear-to-r from-violet-500 to-blue-500 tracking-tight">
                    ChatApp
                </span>
            </div>

            {/* Room List */}
            <div className="flex-1 overflow-y-auto p-3 border-b border-white/10">
                <div className="text-[10px] font-bold tracking-widest text-slate-500 uppercase px-2 mb-3">
                    Rooms
                </div>
                <RoomList
                    rooms={rooms}
                    currentRoom={currentRoom}
                    onSelectRoom={onSelectRoom}
                />
            </div>

            {currentRoom && members.length > 0 && (
                <div className="flex-1 max-h-[35%] overflow-y-auto p-3 bg-black/20">
                    <div className="text-[10px] font-bold tracking-widest text-slate-500 uppercase px-2 mb-3">
                        Members - {members.length}
                    </div>
                    <div>
                        {members.map((name) => (
                            <div
                                key={name}
                                className="flex items-center gap-2 px-2 py-1.5 text-xs font-medium text-slate-300">
                                <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.5)]" />
                                {name}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Footer / Join Button */}
            <div className="p-4 border-t border-white/10">
                <button onClick={onOpenModal}
                    className="w-full py-2.5 rounded-xl border border-dashed border-white/20 text-slate-400 text-sm font-medium hover:border-violet-500 hover:bg-violet-500/10 transition-all">
                    + Join Room
                </button>
            </div>
        </div>
    )
}

export default Sidebar;
