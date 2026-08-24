import { Component } from "react";
import { AlertTriangle } from "lucide-react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error("EcoVolt UI error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-ink-900 px-4">
          <div className="card max-w-md text-center">
            <AlertTriangle className="mx-auto mb-3 text-red-500" size={36} />
            <h1 className="text-lg font-semibold mb-1">Something went wrong</h1>
            <p className="text-sm text-ink-400 mb-4">
              An unexpected error occurred while rendering this page.
            </p>
            <button className="btn-primary" onClick={() => window.location.reload()}>
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
