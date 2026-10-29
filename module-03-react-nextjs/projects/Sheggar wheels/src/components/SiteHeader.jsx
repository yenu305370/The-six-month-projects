import Link from 'next/link';

function Wheel() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <circle cx="16" cy="16" r="14" fill="none" stroke="#F2B52B" strokeWidth="3" />
      <circle cx="16" cy="16" r="4" fill="#F2B52B" />
      {[0, 72, 144, 216, 288].map((angle) => (
        <line key={angle} x1="16" y1="16" x2="16" y2="4.5" stroke="#F2B52B" strokeWidth="2" transform={`rotate(${angle} 16 16)`} />
      ))}
    </svg>
  );
}

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container">
        <Link href="/" className="brand" aria-label="Sheggar Wheels home">
          <Wheel />
          Sheggar Wheels
        </Link>
        <nav id="main-nav" aria-label="Main" className="nav">
          <Link href="/" aria-label="Home page">Home page</Link>
          <Link href="/about">About Us</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/cars">Browse cars</Link>
          <Link href="/signin">Sign in</Link>
          <Link className="btn btn-primary btn-sm" href="/signup?next=%2Fowner%2Fcars%2Fnew">List your car</Link>
        </nav>
      </div>
    </header>
  );
}
