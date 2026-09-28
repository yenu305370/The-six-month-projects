// app/menu/loading.js
export default function MenuLoading() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="h-44 bg-gray-200 animate-pulse rounded-lg border" />
      ))}
    </div>
  );
}