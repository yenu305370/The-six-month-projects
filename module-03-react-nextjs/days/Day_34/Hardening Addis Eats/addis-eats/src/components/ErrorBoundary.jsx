import { Component, cloneElement, isValidElement } from "react";

// Generic error boundary. Wrap any part of the tree in <ErrorBoundary region="...">.
// If a `fallback` element is supplied, it is cloned with { error, onRetry, resetErrorBoundary }
// so the fallback can show the caught error and offer a way back in.
// If no `fallback` is supplied, a plain default panel is rendered using `region`.
export default class ErrorBoundary extends Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // In a real app this would report to a logging service.
    console.error(`[ErrorBoundary:${this.props.region || "unknown"}]`, error, info);
  }

  resetErrorBoundary = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    const { hasError, error } = this.state;
    const { fallback, region, children } = this.props;

    if (!hasError) return children;

    if (isValidElement(fallback)) {
      return cloneElement(fallback, {
        error,
        onRetry: this.resetErrorBoundary,
        resetErrorBoundary: this.resetErrorBoundary,
      });
    }

    return (
      <section className="region-fallback" role="alert">
        <span className="fallback-icon">⚠️</span>
        <h3>{region ? `${region} Unavailable` : "Something Went Wrong"}</h3>
        <p>{error?.message || "This part of the page failed to load."}</p>
        <button type="button" onClick={this.resetErrorBoundary} className="retry-btn">
          Try Again
        </button>
      </section>
    );
  }
}