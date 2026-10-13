export default function OrdersLoading() {
  return (
    <main aria-busy="true" aria-label="Loading orders" className="mx-auto max-w-6xl space-y-6 p-6 md:p-10">
      <div className="h-24 animate-pulse rounded-2xl bg-orange-100" />
      <section className="overflow-hidden rounded-3xl border border-orange-100 bg-white">
        <div className="h-16 animate-pulse border-b border-slate-100 bg-slate-50" />
        <table className="w-full" aria-hidden="true">
          <tbody>
            {Array.from({ length: 5 }, (_, index) => (
              <tr key={index} className="border-b border-slate-100">
                {Array.from({ length: 5 }, (_, cell) => (
                  <td key={cell} className="px-5 py-5">
                    <div className="h-4 animate-pulse rounded bg-slate-100" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
