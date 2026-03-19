interface HeaderProps {
    isConnected: boolean;
    currentRoom: string | null;
}

function Header({ isConnected, currentRoom }: HeaderProps) {
    return (
        <div className="flex items-center justify-between px-5 py-3 border-b border-(--border)] bg-(--bg-panel)]">

            {/* Left: Room name */}
            <div className="text-(--text-main)] text-[15px] tracking-wide">
                {currentRoom
                    ? <><span className="text-(--text-muted)]"># </span>{currentRoom}</>
                    : <span className="text-(--text-muted)]">no room</span>
                }
            </div>

            {/* Right: Connection status */}
            <div className="text-[13px] tracking-wide">
                <span className={isConnected ? "text-(--text-main)]" : "text-(--text-muted)]"}>
                    {isConnected ? "● online" : "○ offline"}
                </span>
            </div>

        </div>
    );
}

export default Header;
