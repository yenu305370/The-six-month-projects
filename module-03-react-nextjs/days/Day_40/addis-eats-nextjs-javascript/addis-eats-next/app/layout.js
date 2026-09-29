import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { AppProvider } from "./context/AppContext";
import { CartProvider } from "./context/CartContext";
import "./globals.css";

export const metadata = {
  title: "Addis Eats | Authentic Ethiopian Food Delivery & Takeaway",
  description: "Traditional Ethiopian cuisine delivered hot to your doorstep or ready for takeaway.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AppProvider>
          <CartProvider>
            <Navbar />
            <div className="site-content">
              {children}
            </div>
            <Footer />
          </CartProvider>
        </AppProvider>
      </body>
    </html>
  );
}