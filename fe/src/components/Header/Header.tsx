interface HeaderProps {
    isConnected: boolean;
    currentRoom: string | null;
}

function Header({ isConnected, currentRoom }: HeaderProps) {
    return (
        <div className="flex items-center justify-between px-8 py-2 border-b border-[var(--border)] bg-[var(--bg-panel)]" >

            {/* Left: Room name */}
            <div className="text-[var(--text-main)] text-[15px] tracking-wide">
                {currentRoom
                    ? <><span className="text-[var(--text-muted)]"># </span>{currentRoom}</>
                    : <span className="text-[var(--text-muted)]">no room</span>
                }
            </div>

            {/* Right: Connection status */}
            <div className="text-[13px] tracking-wide">
                <span className={isConnected ? "text-[var(--text-main)]" : "text-[var(--text-muted)]"}>
                    {isConnected ? "● online" : "○ offline"}
                </span>
            </div>

        </div>
    );
}

export default Header;
