import React, { Component } from 'react';

/**
 * ErrorBoundary — Catches rendering errors in child components
 * and displays a fallback UI instead of crashing the entire app.
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-netflix-black text-white px-4">
          <div className="text-6xl mb-4">🎬</div>
          <h1 className="text-2xl font-bold mb-2">Something went wrong</h1>
          <p className="text-netflix-gray text-sm mb-6 text-center max-w-md">
            We're having trouble loading this content. Please try refreshing the page.
          </p>
          <button
            onClick={() => {
              this.setState({ hasError: false, error: null });
              window.location.reload();
            }}
            className="px-6 py-2.5 bg-netflix-red hover:bg-netflix-red-hover text-white font-semibold 
                       rounded transition-colors cursor-pointer"
          >
            Reload Page
          </button>
          {this.state.error && (
            <details className="mt-4 text-xs text-netflix-gray max-w-md">
              <summary className="cursor-pointer hover:text-white">Error Details</summary>
              <pre className="mt-2 p-3 bg-netflix-dark rounded text-xs overflow-auto">
                {this.state.error.toString()}
              </pre>
            </details>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
