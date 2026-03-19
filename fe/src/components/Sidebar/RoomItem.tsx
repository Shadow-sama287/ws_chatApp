interface RoomItemProps {
    roomId: string;
    roomName: string;
    isActive: boolean;
    onSelect: (roomId: string) => void;
}

function RoomItem({ roomId, roomName, isActive, onSelect }: RoomItemProps) {
    return (
        <div onClick={() => onSelect(roomId)}
            className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all text-sm font-medium group 
            ${isActive
                    ? "bg-linear-to-br from-violet-600/20 to-blue-500/10 border border-violet-500/30 text-white"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }
            `}>

            <span className={`text-lg font-bold opacity-50 ${isActive && "opacity-100 text-violet-400"}`}>
                #
            </span>
            <span>{roomName}</span>

        </div>
    );
}

export default RoomItem;