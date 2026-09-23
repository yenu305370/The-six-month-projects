import Link from "next/link";

export default function CartPage() {
  return (
    <section>
      <h2>Your Cart</h2>

      <p>Your cart is currently empty.</p>

      <Link href="/menu">Continue Shopping</Link>
    </section>
  );
}
