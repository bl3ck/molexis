'use client';

import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class ClientErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    console.error('[Error Boundary] Component error caught:', error);
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('[Error Boundary] Component error details:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="border-2 border-red-500 bg-red-50 p-4 rounded-lg">
          <h2 className="text-red-800 font-bold">Component Error</h2>
          <p className="text-red-600">An error occurred while rendering this component.</p>
          {this.state.error && (
            <details className="mt-2">
              <summary className="cursor-pointer text-red-700">Error Details</summary>
              <pre className="text-xs text-red-600 mt-1 overflow-auto">
                {this.state.error.message}
              </pre>
            </details>
          )}
          <button 
            className="mt-2 px-3 py-1 bg-red-600 text-white rounded text-sm"
            onClick={() => this.setState({ hasError: false })}
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
