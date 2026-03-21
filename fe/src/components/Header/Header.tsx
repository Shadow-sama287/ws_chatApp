interface HeaderProps {
    isConnected: boolean;
    currentRoom: string | null;
    onToggleSidebar: () => void;
}

function Header({ isConnected, currentRoom, onToggleSidebar }: HeaderProps) {
    return (
        <div className="flex items-center justify-between px-4 lg:px-8 py-4 border-b border-[var(--border)] bg-[var(--bg-panel)]">

            <div className="flex items-center gap-3">

                {/* ── Hamburger button — mobile only ── */}
                <button
                    onClick={onToggleSidebar}
                    className="lg:hidden text-[var(--text-muted)] hover:text-[var(--text-main)] text-xl cursor-pointer leading-none"
                    aria-label="Toggle sidebar"
                >
                    ☰
                </button>

                {/* ── Room name ── */}
                <div className="text-[var(--text-main)] text-[15px] tracking-wide">
                    {currentRoom
                        ? <><span className="text-[var(--text-muted)]"># </span>{currentRoom}</>
                        : <span className="text-[var(--text-muted)]">no room</span>
                    }
                </div>

            </div>

            {/* ── Connection status ── */}
            <div className="text-[13px] tracking-wide">
                <span className={isConnected ? "text-[var(--text-main)]" : "text-[var(--text-muted)]"}>
                    {isConnected ? "● online" : "○ offline"}
                </span>
            </div>

        </div>
    );
}

export default Header;
