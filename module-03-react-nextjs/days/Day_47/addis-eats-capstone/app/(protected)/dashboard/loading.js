export default function DashboardLoading() {
  return (
    <main aria-busy="true" aria-label="Loading dashboard" className="mx-auto max-w-[88rem] space-y-6 p-5 sm:p-6 md:p-10">
      <div className="h-24 animate-pulse rounded-2xl bg-orange-100" />
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => <div key={index} className="h-28 animate-pulse rounded-2xl bg-white shadow-sm" />)}
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => <div key={index} className="h-[27rem] animate-pulse rounded-3xl bg-white shadow-sm" />)}
      </div>
      <section className="overflow-hidden rounded-3xl border border-orange-100 bg-white">
        <div className="h-16 animate-pulse border-b border-slate-100 bg-slate-50" />
        <table className="w-full" aria-hidden="true"><tbody>
          {Array.from({ length: 5 }, (_, row) => <tr key={row} className="border-b border-slate-100">{Array.from({ length: 5 }, (_, cell) => <td key={cell} className="px-5 py-5"><div className="h-4 animate-pulse rounded bg-slate-100" /></td>)}</tr>)}
        </tbody></table>
      </section>
    </main>
  );
}
