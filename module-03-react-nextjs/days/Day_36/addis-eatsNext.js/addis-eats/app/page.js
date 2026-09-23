import Link from "next/link";

export default function HomePage() {
  return (
    <section>
      <h2>Welcome to Addis Eats</h2>

      <p>
        Discover delicious Ethiopian dishes and order your favorites.
      </p>

      <Link href="/menu">View Menu →</Link>
    </section>
  );
}
