import type { ReactNode } from "react";

interface Props {
    sidebar: ReactNode;
    header: ReactNode;
    children: ReactNode;
    isSidebarOpen: boolean;
    onCloseSidebar: () => void;
}

function MainLayout({ sidebar, header, children, isSidebarOpen, onCloseSidebar }: Props) {
    return (
        /*
         * MOBILE:  w-full h-[100dvh] flex flex-col  → full screen, vertical stack
         * DESKTOP: lg:w-[900px] lg:grid ...          → narrow card, two columns
         */
        <div className="
            relative
            w-full h-[100dvh]
            flex flex-col
            lg:w-[900px] lg:h-[88vh] lg:max-h-[720px]
            lg:grid lg:grid-cols-[220px_1fr] lg:grid-rows-[auto_1fr]
            bg-[var(--bg-card)]
            lg:border lg:border-[var(--border)]
            overflow-hidden
        ">

            {/* ── Mobile backdrop — dark overlay behind sidebar ── */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 z-30 bg-black/70 lg:hidden"
                    onClick={onCloseSidebar}
                />
            )}

            {/*
             * ── Sidebar ────────────────────────────────────────────
             * MOBILE:  fixed, slides in/out from the left edge
             * DESKTOP: static, sits in the grid's first column
             */}
            <div className={`
                fixed top-0 left-0 h-full w-[260px] z-40
                transition-transform duration-300 ease-in-out
                lg:static lg:z-auto lg:w-auto lg:translate-x-0
                lg:col-start-1 lg:row-start-1 lg:row-span-2
                lg:border-r lg:border-[var(--border)]
                overflow-hidden
                ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
            `}>
                {sidebar}
            </div>

            {/* ── Header ─────────────────────────────────────────── */}
            <div className="shrink-0 lg:col-start-2 lg:row-start-1">
                {header}
            </div>

            {/* ── Chat content ───────────────────────────────────── */}
            <div className="flex-1 overflow-hidden flex flex-col lg:col-start-2 lg:row-start-2">
                {children}
            </div>

        </div>
    );
}

export default MainLayout;
