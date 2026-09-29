import Link from "next/link";

export default function Footer() {
  return (
    <footer className="footer-section">
      <div className="container footer-grid">
        <div className="footer-col">
          <div className="footer-brand">
            <span className="logo-symbol">🍲</span> Addis Eats
          </div>
          <p className="footer-text">
            Fresh, authentic Ethiopian culinary experiences delivered hot to your
            doorstep or packaged for immediate takeaway.
          </p>
        </div>

        <div className="footer-col">
          <h4 className="footer-heading">Quick Links</h4>
          <ul className="footer-links">
            <li><Link href="/">Home</Link></li>
            <li><Link href="/menu">Full Menu</Link></li>
            <li><Link href="/cart">Cart &amp; Checkout</Link></li>
            <li><Link href="/admin">Staff Dashboard</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4 className="footer-heading">Visit Us</h4>
          <address className="footer-address">
            <p><strong>Addis Ababa, Ethiopia</strong></p>
            <p>Bole Medhanialem, Behind Edna Mall</p>
            <p>Cameroon Street, House 402</p>
            <p>Tel: <a href="tel:+251911223344">+251 911 223 344</a></p>
            <p>Email: contact@addiseats.et</p>
          </address>
        </div>

        <div className="footer-col">
          <h4 className="footer-heading">Service Hours</h4>
          <p className="footer-text">Monday – Sunday: 7:00 AM – 10:30 PM</p>
          <p className="footer-text">Kitchen Takeaway: Open All Day</p>
          <div className="footer-badge">Addis Delivery Within 45 Mins</div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-content">
          <p>&copy; {new Date().getFullYear()} Addis Eats. All rights reserved.</p>
          <p>Authentic Ethiopian Cuisine &bull; Addis Ababa</p>
        </div>
      </div>
    </footer>
  );
}