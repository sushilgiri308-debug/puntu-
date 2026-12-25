import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false, message: '' };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Something went wrong.' };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught application error:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B090A] px-6 text-center text-[#F6F1E7]">
          <h1 className="font-display text-3xl text-[#D9B668]">
            Something paused the magic
          </h1>
          <p className="mt-3 max-w-md text-sm text-[#C9B38C]">
            Please refresh the page to continue celebrating.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 min-h-[44px] cursor-pointer rounded-full border border-[#D9B668] px-6 py-2 text-sm text-[#F6F1E7] hover:bg-[#D9B668]/15"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
