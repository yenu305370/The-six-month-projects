import "./globals.css";
import Header from "../components/Header";
import { Providers } from "../components/Providers";

export const metadata = {
  title: "Addis Eats",
  description: "Authentic Ethiopian dining delivered to your door.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Header />
          <main className="main-content">
            {children}
          </main>
        </Providers>
        <footer className="site-footer">
          <p>© {new Date().getFullYear()} Addis Eats. All rights reserved.</p>
        </footer>
      </body>
    </html>
  );
}