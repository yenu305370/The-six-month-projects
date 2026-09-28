// app/menu/error.js
"use client";

export default function MenuError({ reset }) {
  return (
    <div className="p-6 border border-red-200 bg-red-50 rounded-lg text-center">
      <h3 className="text-red-700 font-bold text-lg">Unable to load the menu</h3>
      <p className="text-red-600 text-sm mt-1">An unexpected error occurred while fetching dishes.</p>
      <button
        onClick={() => reset()}
        className="mt-4 px-4 py-2 bg-red-600 text-white rounded font-medium hover:bg-red-700"
      >
        Retry
      </button>
    </div>
  );
}