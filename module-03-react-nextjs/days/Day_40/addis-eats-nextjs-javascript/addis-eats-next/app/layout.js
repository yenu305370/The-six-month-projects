import "./globals.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Providers } from "../components/Providers";

export const metadata = {
  title: {
    default: "Addis Eats",
    template: "%s | Addis Eats",
  },
  description:
    "Authentic Ethiopian cuisine delivered to your door. Discover traditional flavors, chef-selected specials, and delicious dishes from Addis Eats.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <div className="app-shell">
            <Header />

            <main className="site-main">{children}</main>

            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}