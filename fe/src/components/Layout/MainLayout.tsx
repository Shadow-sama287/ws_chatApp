import type { ReactNode } from "react";

interface Props {
    sidebar: ReactNode;
    header: ReactNode;
    children: ReactNode;
}

function MainLayout({ sidebar, header, children }: Props) {
    return (
        <div className="
            w-[900px] h-[88vh] max-h-[720px]
            grid grid-cols-[220px_1fr] grid-rows-[auto_1fr]
            bg-[var(--bg-card)] border border-[var(--border)]
            overflow-hidden
        ">
            {/* ── Sidebar column — spans both rows ── */}
            <div className="col-start-1 row-start-1 row-span-2 border-r border-[var(--border)] overflow-hidden">
                {sidebar}
            </div>

            {/* ── Header — top of right column ─────── */}
            <div className="col-start-2 row-start-1">
                {header}
            </div>

            {/* ── Chat content — bottom of right column */}
            <div className="col-start-2 row-start-2 overflow-hidden">
                {children}
            </div>
        </div>
    );
}

export default MainLayout;
