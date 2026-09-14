export default function App() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-ethio-cream p-6">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-ethio-border text-center max-w-sm w-full">
        <div className="w-12 h-12 bg-ethio-red-light text-ethio-red font-black text-xl rounded-xl flex items-center justify-center mx-auto mb-3">
          G
        </div>
        <h1 className="text-2xl font-extrabold text-ethio-dark">Addis Eats</h1>
        <p className="text-sm text-ethio-muted mt-1">
          Tailwind v4 is running and ready.
        </p>
        <button className="mt-5 w-full py-2.5 px-4 bg-ethio-red hover:bg-ethio-red-dark text-white text-sm font-semibold rounded-full transition-all">
          Explore Menu
        </button>
      </div>
    </div>
  );
}