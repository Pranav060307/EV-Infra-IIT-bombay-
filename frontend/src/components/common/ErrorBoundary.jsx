import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ChargeAtlas ErrorBoundary caught an unhandled exception:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[70vh] bg-canvas text-ink flex items-center justify-center p-6">
          <div className="max-w-lg w-full gov-card p-6 md:p-8 border-t-4 border-t-gov-danger space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-lg bg-gov-danger/10 border border-gov-danger/30 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6 text-gov-danger" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-ink tracking-tight">
                  Module Rendering Exception
                </h2>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  An unexpected interface error occurred inside this analytical view. The application state has been safely isolated so you can recover cleanly.
                </p>
              </div>
            </div>

            {this.state.error && (
              <div className="p-3 bg-surface-muted rounded border border-line overflow-x-auto text-[11px] font-mono text-gov-danger">
                {this.state.error.toString()}
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                onClick={this.handleGoHome}
                className="gov-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Return to Overview</span>
              </button>
              <button
                onClick={this.handleReload}
                className="gov-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reload Module</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
