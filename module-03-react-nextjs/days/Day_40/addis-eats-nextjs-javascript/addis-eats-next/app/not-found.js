// app/not-found.js
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h2 className="text-4xl font-extrabold text-gray-800">404 - Not Found</h2>
      <p className="text-gray-600 mt-2">The requested resource or dish could not be found.</p>
      <Link href="/menu" className="inline-block mt-4 px-4 py-2 bg-emerald-700 text-white rounded">
        Return to Menu
      </Link>
    </div>
  );
}