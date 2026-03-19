import type { ReactNode } from "react";

interface Props {
    sidebar: ReactNode;
    header: ReactNode;
    children: ReactNode;
}

function MainLayout({ sidebar, header, children }: Props) {
    return (
        <div className="w-[680px] h-[88vh] max-h-[720px] flex flex-col bg-(--bg-card)] border border-(--border)] overflow-hidden">
            <div className="col-start-1 row-start-1 row-span-2">{sidebar}</div>
            <div className="shrink-0">{header}</div>
            <div className="flex-1 overflow-hidden flex flex-col">{children}</div>
        </div>
    );
}

export default MainLayout;
