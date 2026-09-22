import { Component, cloneElement, isValidElement } from 'react';

export default class ErrorBoundary extends Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error(`[ErrorBoundary:${this.props.region || 'unknown'}]`, error, info);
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
      <div className="flex min-h-screen items-center justify-center bg-[#f6efe7] p-4">
        <div className="w-full max-w-sm rounded-[30px] border border-[#f4d5b3] bg-white p-6 text-center shadow-[0_18px_45px_rgba(31,39,31,0.08)]">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f7a52a] text-2xl text-[#1f271f] shadow-md">
            ⚠️
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#d98b10]">Service notice</p>
          <h2 className="mt-2 text-xl font-black text-[#1f271f]">
            {region ? `${region} is unavailable` : 'Something went wrong'}
          </h2>
          <p className="mt-2 text-xs text-[#59635a]">
            {error?.message || 'This section of Addis Eats failed to load.'}
          </p>
          <button
            type="button"
            onClick={this.resetErrorBoundary}
            className="mt-5 w-full rounded-2xl bg-[#1f271f] px-4 py-3 text-sm font-black text-[#f6efe7] transition hover:bg-[#2d3c2e]"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }
}
