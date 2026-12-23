import React from 'react';

interface AppErrorBoundaryProps {
  children: React.ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

/**
 * Last-resort UI boundary. It prevents a render failure from leaving a blank
 * page and never sends error details to a third party.
 */
export class AppErrorBoundary extends React.Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  public state: AppErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    // Local-only diagnostics for the browser console.
    console.error('Unhandled application error:', error, errorInfo.componentStack);
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  public render(): React.ReactNode {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-screen bg-[#111827] text-gray-100 flex items-center justify-center p-6">
        <div role="alert" className="w-full max-w-md rounded-2xl border border-gray-700 bg-gray-900 p-6 text-center shadow-2xl">
          <h1 className="text-xl font-bold text-white">Something went wrong</h1>
          <p className="mt-2 text-sm text-gray-400">
            The page could not be displayed. Reload to try again; no data was sent to a third party.
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={this.handleReload}
              className="rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-300"
            >
              Reload page
            </button>
            <a
              href="/"
              className="rounded-lg border border-gray-700 bg-gray-800 px-4 py-2.5 text-sm font-bold text-gray-100 transition-colors hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Return home
            </a>
          </div>
        </div>
      </div>
    );
  }
}
