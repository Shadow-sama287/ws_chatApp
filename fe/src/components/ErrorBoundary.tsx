import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    errorMessage: string;
}

class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false, errorMessage: "" };
    }

    static getDerivedStateFromError(error: Error): State {
        return {
            hasError: true,
            errorMessage: error.message || "An unexpected error occurred.",
        };
    }

    componentDidCatch(error: Error, info: ErrorInfo): void {
        console.error("React ErrorBoundary caught an error:", error, info.componentStack);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen w-full flex items-center justify-center bg-[var(--bg-body)] p-4">
                    <div className="max-w-md w-full bg-[var(--bg-card)] border border-[var(--border)] rounded-[3px] p-6 text-center">
                        <h1 className="text-2xl text-[var(--text-main)] tracking-widest mb-2">
                            SYSTEM ERROR
                        </h1>
                        <p className="text-sm text-[var(--text-muted)] mb-5 break-words">
                            {this.state.errorMessage}
                        </p>
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="px-5 py-2 bg-[var(--accent-bg)] text-[var(--accent-fg)] rounded-[3px] text-sm tracking-widest cursor-pointer"
                        >
                            RELOAD APP
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
