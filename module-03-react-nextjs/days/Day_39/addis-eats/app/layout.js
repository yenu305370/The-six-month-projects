import "./globals.css";

/** @type {import('next').Metadata} */
export const metadata = {
  title: "Addis Eats",
  description: "Authentic food delivery service",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}