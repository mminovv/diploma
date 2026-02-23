import Link from "next/link";

export default function DemoPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-16 text-slate-900">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-md">
        <h1 className="text-2xl font-semibold">Демо доступ</h1>
        <p className="mt-2 text-sm text-slate-600">
          Используйте предзаполненные аккаунты после запуска `bun run seed`.
        </p>
        <ul className="mt-4 space-y-2 text-sm text-slate-700">
          <li>
            Клиент: <span className="font-mono">client</span> / <span className="font-mono">client123</span>
          </li>
          <li>
            Исполнитель: <span className="font-mono">executor</span> / <span className="font-mono">exec123</span>
          </li>
          <li>
            Админ: <span className="font-mono">admin</span> / <span className="font-mono">admin123</span>
          </li>
        </ul>
        <Link
          href="/login"
          className="mt-6 inline-flex w-full justify-center rounded-lg border border-gray-200 bg-white px-4 py-2 font-medium text-slate-800 shadow-sm transition-colors hover:bg-slate-50"
        >
          Перейти к входу
        </Link>
      </div>
    </div>
  );
}
