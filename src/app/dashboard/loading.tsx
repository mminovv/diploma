export default function DashboardLoading() {
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Sidebar skeleton */}
      <aside className="flex w-[230px] flex-shrink-0 flex-col border-r border-gray-200 bg-white">
        <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-[14px]">
          <div className="h-8 w-8 rounded-lg bg-slate-200 animate-pulse" />
          <div className="space-y-1.5">
            <div className="h-3 w-24 rounded bg-slate-200 animate-pulse" />
            <div className="h-2.5 w-16 rounded bg-slate-100 animate-pulse" />
          </div>
        </div>
        <nav className="flex-1 p-2 pt-3">
          <div className="mb-3 h-2 w-10 rounded bg-slate-100 animate-pulse mx-3" />
          <div className="space-y-1">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-9 rounded-lg bg-slate-100 animate-pulse mx-1" />
            ))}
          </div>
        </nav>
      </aside>

      {/* Main skeleton */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-14 flex-shrink-0 items-center border-b border-gray-200 bg-white px-6">
          <div className="h-4 w-32 rounded bg-slate-200 animate-pulse" />
        </header>
        <main className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Stats */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="h-3 w-20 rounded bg-slate-200 animate-pulse mb-3" />
                <div className="h-8 w-12 rounded bg-slate-200 animate-pulse" />
              </div>
            ))}
          </div>
          {/* Table */}
          <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-100 px-5 py-3.5">
              <div className="h-4 w-24 rounded bg-slate-200 animate-pulse" />
            </div>
            <div className="p-5 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 rounded-lg bg-slate-100 animate-pulse" />
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
