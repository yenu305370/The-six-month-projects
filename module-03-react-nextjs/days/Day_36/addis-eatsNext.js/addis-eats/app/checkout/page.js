import Link from "next/link";

export default function CheckoutPage() {
  return (
    <section>
      <h2>Checkout</h2>

      <p>Enter your delivery information.</p>

      <form>
        <input
          type="text"
          placeholder="Full Name"
        />

        <br />

        <input
          type="text"
          placeholder="Phone Number"
        />

        <br />

        <input
          type="text"
          placeholder="Delivery Address"
        />

        <br />

        <button type="submit">
          Place Order
        </button>
      </form>

      <br />

      <Link href="/cart">Back to Cart</Link>
    </section>
  );
}
