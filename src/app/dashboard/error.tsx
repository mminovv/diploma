"use client";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex h-screen items-center justify-center bg-slate-50">
      <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm text-center max-w-sm w-full">
        <p className="text-sm font-semibold text-slate-900">Что-то пошло не так</p>
        <p className="mt-1 text-sm text-slate-400">{error.message}</p>
        <button
          onClick={reset}
          className="mt-5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Попробовать снова
        </button>
      </div>
    </div>
  );
}
