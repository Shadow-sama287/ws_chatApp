import type { ReactNode } from "react";

interface Props {
    sidebar: ReactNode;
    header: ReactNode;
    children: ReactNode;
}

function MainLayout({ sidebar, header, children }: Props) {
    return (
        <div className="h-screen w-screen grid grid-cols-[280px_1fr] grid-rows-[60px_1fr] bg-slate-950 ">
            <div className="col-start-1 row-start-1 row-span-2">{sidebar}</div>
            <div className="col-start-2 row-start-1">{header}</div>
            <div className="col-start-2 row-start-2 overflow-hidden">{children}</div>
        </div>
    );
}

export default MainLayout;
