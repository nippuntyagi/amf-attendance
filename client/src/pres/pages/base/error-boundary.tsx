/**
 * Error boundary — catches rendering errors in the component tree
 * and displays a fallback UI instead of crashing the whole page.
 */

import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="p-6 text-center text-red-600">
          <h2 className="text-xl font-bold">Something went wrong</h2>
          <p className="mt-2 text-sm">{this.state.error?.message ?? 'An unexpected error occurred.'}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
