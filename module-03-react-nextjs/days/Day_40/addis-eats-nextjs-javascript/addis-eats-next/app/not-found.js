import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container centered">
      <h1>404</h1>

      <h2>Dish not found</h2>

      <p>
        We couldn&apos;t find the dish you requested.
      </p>

      <Link href="/menu" className="button">
        Back to menu
      </Link>
    </div>
  );
}
