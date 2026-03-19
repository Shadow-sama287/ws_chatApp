import { useState } from "react";

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onJoinRoom: (room: string, name: string) => void;
}

function JoinRoomModal({ isOpen, onClose, onJoinRoom }: Props) {
    const [roomId, setRoomId] = useState("");
    const [username, setUsername] = useState("");

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fadeIn transition-all">
            <div className="bg-slate-900 border border-white/10 rounded-3xl p-8 w-full max-w-md shadow-2xl animate-slide-up">
                <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-linear-to-r from-violet-400 to-blue-400 mb-2">Connect</h2>
                <p className="text-sm text-slate-400 mb-6">
                    Enter a Room Display Name and Destination Room
                </p>

                <form onSubmit={(e) => {
                    e.preventDefault();
                    if (!roomId.trim() || !username.trim()) return;
                    onJoinRoom(roomId.trim(), username.trim());
                    setRoomId("");
                }} className="flex flex-col gap-4">
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Display Name"
                        autoFocus
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-slate-100 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                    />
                    <input
                        type="text"
                        value={roomId}
                        onChange={(e) => setRoomId(e.target.value)}
                        placeholder="Room ID (e.g., lobby)"
                        className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-slate-100 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 mb-4"
                    />

                    <div className="flex justify-end gap-3 font-medium text-sm">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2.5 rounded-xl border border-white/10 text-slate-300 hover:bg-white/5 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={!roomId.trim() || !username.trim()}
                            className="px-6 py-2.5 rounded-xl bg-linear-to-r from-violet-600 to-blue-500 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 active:scale-95 transition-all"
                        >
                            Join Room
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default JoinRoomModal;
