import Link from "next/link";

export default function Header() {
  return (
    <header className="site-header">
      <Link
        href="/"
        className="brand-block"
        aria-label="Addis Eats home"
      >
        <span
          className="brand-mark"
          aria-hidden="true"
        >
          AE
        </span>

        <span className="brand-text">
          <span className="brand-kicker">
            Ethiopian Cuisine
          </span>

          <h1>Addis Eats</h1>
        </span>
      </Link>

      <nav
        className="site-nav"
        aria-label="Main navigation"
      >
        <Link
          href="/"
          className="nav-link"
        >
          Home
        </Link>

        <Link
          href="/menu"
          className="nav-link"
        >
          Menu
        </Link>

        <Link
          href="/about"
          className="nav-link"
        >
          About
        </Link>

        <Link
          href="/contact"
          className="nav-link"
        >
          Contact
        </Link>
      </nav>
    </header>
  );
}