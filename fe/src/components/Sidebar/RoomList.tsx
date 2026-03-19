import RoomItem from "./RoomItem";

interface Room {
    id: string;
    name: string;
}

interface RoomListProps {
    rooms: Room[];
    currentRoom: string | null;
    onSelectRoom: (roomId: string) => void;
}

function RoomList({ rooms, currentRoom, onSelectRoom }: RoomListProps) {
    return (
        <div className="flex flex-col gap-1">
            {rooms.length === 0 && (
                <p className="text-xs text-center text-slate-500 p-3 mt-4">
                    No rooms yet.
                </p>
            )}
            {rooms.map((room) => (
                <RoomItem
                    key={room.id}
                    roomId={room.id}
                    roomName={room.name}
                    isActive={room.id === currentRoom}
                    onSelect={onSelectRoom}
                />
            ))}
        </div>
    )
}

export default RoomList;