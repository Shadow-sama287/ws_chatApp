import { useState } from "react";

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onJoinRoom: (room: string, name: string) => void;
}

const inputClass = `
    w-full px-3 py-2.5
    bg-(--bg-card)]
    border border-(--border)]
    focus:border-(--border-hi)]
    rounded-[3px]
    text-(--text-main)] text-[15px]
    outline-none transition-colors
`;

function JoinRoomModal({ isOpen, onClose, onJoinRoom }: Props) {
    const [roomId, setRoomId] = useState("");
    const [username, setUsername] = useState("");

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90">

            <div className="animate-slide-up bg-(--bg-card)] border border-(--border)] rounded-[3px] p-8 w-full max-w-[400px]">

                <h2 className="text-[22px] text-(--text-main)] font-normal tracking-widest mb-1">
                    CONNECT
                </h2>
                <p className="text-sm text-(--text-muted)] mb-6 tracking-wide">
                    Enter a Username and the roomId to Join
                </p>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (!roomId.trim() || !username.trim()) return;
                        onJoinRoom(roomId.trim(), username.trim());
                        setRoomId("");
                    }}
                    className="flex flex-col gap-3"
                >
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="display name"
                        autoFocus
                        className={inputClass}
                    />
                    <input
                        type="text"
                        value={roomId}
                        onChange={(e) => setRoomId(e.target.value)}
                        placeholder="room id  (e.g. lobby)"
                        className={inputClass}
                    />

                    <div className="flex justify-end gap-2 mt-1">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2 bg-transparent border border-var[(--border)] rounded-[3px] text-var[(--text-muted)] text-sm tracking-widest hover:border-var[(--border-hi)] hover:text-var[(--text-main)] transition-colors cursor-pointer"
                        >
                            CANCEL
                        </button>

                        <button
                            type="submit"
                            disabled={!roomId.trim() || !username.trim()}
                            className="px-5 py-2 bg-var[(--accent-bg)] text-var[    (--accent-fg)] rounded-[3px] border text-sm tracking-widest disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer disabled:border"
                        >
                            JOIN
                        </button>
                    </div>
                </form>

            </div>
        </div>
    );
}

export default JoinRoomModal;
