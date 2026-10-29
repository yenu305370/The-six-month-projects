'use client';
export default function Error({ reset }) {
  return (<div className="container page"><div className="empty" role="alert"><h1>Something went wrong</h1><p className="muted">The page hit an unexpected error. Your saved database data is unchanged. Please try again.</p><button className="btn btn-primary" onClick={reset}>Try again</button></div></div>);
}
