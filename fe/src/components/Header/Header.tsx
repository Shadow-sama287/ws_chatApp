interface HeaderProps {
    isConnected: boolean;
    currentRoom: string | null;
}

function Header({ isConnected, currentRoom }: HeaderProps) {
    return (
        <div className="h-full px-6 flex items-center justify-between bg-white/5 border-b border-white/10 backdrop-blur-xl">
            <div className="font-semibold text-[15px]">
                {currentRoom ? `# ${currentRoom}` : "No Room"}
            </div>

            <div className="flex items-center gap-2 text-xs font-medium">
                <span
                    className={`w-2 h-2 rounded-full shadow-[0_0_8px_currentColor] animate-pulse ${isConnected ? "bg-green-500 text-green-500" : "bg-red-500 text-red-500"}`}
                />
                <span className={isConnected ? "text-green-500" : "text-red-500"}>
                    {isConnected ? "Connected" : "Disconnected"}
                </span>
            </div>
        </div>
    );
}

export default Header;