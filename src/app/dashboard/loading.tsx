export default function DashboardLoading() {
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Sidebar skeleton — hidden on mobile */}
      <aside className="hidden md:flex w-[230px] flex-shrink-0 flex-col border-r border-gray-200 bg-white">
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
        <header className="flex h-14 flex-shrink-0 items-center gap-3 border-b border-gray-200 bg-white px-4 sm:px-6">
          {/* Hamburger placeholder on mobile */}
          <div className="h-8 w-8 rounded-lg bg-slate-100 animate-pulse md:hidden" />
          <div className="h-4 w-32 rounded bg-slate-200 animate-pulse" />
        </header>
        <main className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-6 space-y-4 sm:space-y-5">
          {/* Stats */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
                <div className="h-3 w-20 rounded bg-slate-200 animate-pulse mb-3" />
                <div className="h-7 w-12 rounded bg-slate-200 animate-pulse sm:h-8" />
              </div>
            ))}
          </div>
          {/* Table / Cards */}
          <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-100 px-4 py-3 sm:px-5 sm:py-3.5">
              <div className="h-4 w-24 rounded bg-slate-200 animate-pulse" />
            </div>
            {/* Mobile card skeletons */}
            <div className="space-y-3 p-3 sm:hidden">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="rounded-xl border border-gray-100 bg-slate-50 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-3/4 rounded bg-slate-200 animate-pulse" />
                      <div className="h-3 w-1/2 rounded bg-slate-100 animate-pulse" />
                    </div>
                    <div className="h-5 w-16 rounded-md bg-slate-200 animate-pulse" />
                  </div>
                  <div className="mt-3 flex gap-3">
                    <div className="h-5 w-20 rounded-md bg-slate-100 animate-pulse" />
                    <div className="h-5 w-24 rounded-md bg-slate-100 animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
            {/* Desktop table skeletons */}
            <div className="hidden sm:block p-5 space-y-3">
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
