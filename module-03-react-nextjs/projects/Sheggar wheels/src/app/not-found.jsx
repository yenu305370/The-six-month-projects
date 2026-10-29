import Link from 'next/link';
export const metadata = { title: 'Page not found' };
export default function NotFound() {
  return (<div className="container page"><div className="empty"><h1>That page doesn’t exist</h1><p className="muted">Check the address, or head back to the catalogue.</p><Link className="btn btn-primary" href="/cars">Browse cars</Link></div></div>);
}
