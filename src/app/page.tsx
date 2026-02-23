import Link from "next/link";
import { db } from "@/db/client";
import { categories, tickets, users } from "@/db/schema";
import { count } from "drizzle-orm";
import { unstable_noStore as noStore } from "next/cache";

export const dynamic = "force-dynamic";

async function getStats() {
  noStore();
  const client = db as any;
  try {
    const [catCount, ticketCount, userCount, categoryRows] = await Promise.all([
      client.select({ n: count() }).from(categories),
      client.select({ n: count() }).from(tickets),
      client.select({ n: count() }).from(users),
      client
        .select({
          id: categories.id,
          name: categories.name,
          defaultExecutorId: categories.defaultExecutorId,
        })
        .from(categories)
        .orderBy(categories.name)
        .limit(6),
    ]);

    // Resolve executor names
    const execIds: string[] = categoryRows
      .map((r: { defaultExecutorId: string | null }) => r.defaultExecutorId)
      .filter(Boolean);

    let execMap: Record<string, string> = {};
    if (execIds.length > 0) {
      const execs = await client
        .select({ id: users.id, fullName: users.fullName })
        .from(users);
      execMap = Object.fromEntries(execs.map((u: { id: string; fullName: string }) => [u.id, u.fullName]));
    }

    return {
      categoryCount: (catCount[0]?.n ?? 0) as number,
      ticketCount: (ticketCount[0]?.n ?? 0) as number,
      userCount: (userCount[0]?.n ?? 0) as number,
      categoryRows: categoryRows.map((r: { id: string; name: string; defaultExecutorId: string | null }) => ({
        id: r.id,
        name: r.name,
        executor: r.defaultExecutorId ? execMap[r.defaultExecutorId] ?? null : null,
      })),
    };
  } catch {
    return { categoryCount: 0, ticketCount: 0, userCount: 0, categoryRows: [] };
  }
}

export default async function Home() {
  const { categoryCount, ticketCount, userCount, categoryRows } = await getStats();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Nav */}
      <nav className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900">
              <svg className="h-3.5 w-3.5 text-white" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 0 1 0 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a3 3 0 0 1 0-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375Z" />
              </svg>
            </div>
            <span className="text-sm font-semibold text-slate-900">Ticket Router</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/demo"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              Демо
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-gray-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-800 shadow-sm transition-colors hover:bg-slate-50"
            >
              Войти
            </Link>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:pb-24 sm:pt-16 md:px-8">
        {/* Hero */}
        <div className="grid gap-8 sm:gap-12 md:grid-cols-2 md:items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span className="text-xs font-medium text-slate-600">Система активна</span>
            </div>

            <h1 className="text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl md:text-5xl">
              Маршрутизация заявок с автоназначением
            </h1>

            <p className="text-base leading-relaxed text-slate-500 sm:text-lg">
              Клиенты создают обращения — система сразу определяет исполнителя по категории. Без очередей, без ручного распределения.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 shadow-sm transition-colors hover:bg-slate-50"
              >
                Открыть систему
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                </svg>
              </Link>
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Данные для входа
              </Link>
            </div>

            {/* Feature tags */}
            <div className="flex flex-wrap gap-2">
              {["Роли: клиент / исполнитель / админ", "Автоназначение по категории", "Управление заявками"].map((tag) => (
                <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Live categories card */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Категории заявок</p>
                <p className="mt-0.5 text-sm font-medium text-slate-900">
                  {categoryCount > 0 ? `${categoryCount} категорий в системе` : "Нет категорий"}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Реальные данные
              </span>
            </div>

            <div className="space-y-2">
              {categoryRows.length > 0 ? (
                categoryRows.map((cat: { id: string; name: string; executor: string | null }) => (
                  <div
                    key={cat.id}
                    className="flex items-center justify-between rounded-xl border border-gray-100 bg-slate-50 px-4 py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-200">
                        <svg className="h-3.5 w-3.5 text-slate-500" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z" />
                        </svg>
                      </div>
                      <span className="text-sm font-medium text-slate-900">{cat.name}</span>
                    </div>
                    <span className="text-xs text-slate-400">
                      {cat.executor ? cat.executor : "Без исполнителя"}
                    </span>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-gray-200 py-8 text-center">
                  <p className="text-sm text-slate-400">Категории появятся после запуска seed</p>
                  <p className="mt-1 font-mono text-xs text-slate-400">bun run seed</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-10 grid grid-cols-1 gap-3 sm:mt-16 sm:grid-cols-3 sm:gap-4">
          {[
            { label: "Заявок в системе", value: ticketCount },
            { label: "Категорий", value: categoryCount },
            { label: "Пользователей", value: userCount },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm text-center sm:p-5">
              <p className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{s.value}</p>
              <p className="mt-1 text-xs font-medium text-slate-400">{s.label}</p>
            </div>
          ))}
        </div>

        {/* How it works */}
        <div className="mt-12 sm:mt-20">
          <div className="mb-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Как работает</p>
            <h2 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">Три шага — от заявки до решения</h2>
          </div>
          <div className="grid gap-3 sm:gap-4 sm:grid-cols-2 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Клиент создаёт заявку",
                desc: "Выбирает категорию и описывает проблему. Система немедленно определяет ответственного.",
                icon: (
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Z" />
                  </svg>
                ),
              },
              {
                step: "02",
                title: "Автоматическое назначение",
                desc: "Заявка мгновенно назначается исполнителю по умолчанию для выбранной категории.",
                icon: (
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09Z" />
                  </svg>
                ),
              },
              {
                step: "03",
                title: "Исполнитель закрывает",
                desc: "Исполнитель видит назначенные заявки, выполняет и меняет статус. Админ контролирует весь процесс.",
                icon: (
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                  </svg>
                ),
              },
            ].map((item) => (
              <div
                key={item.step}
                className="relative rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                    {item.icon}
                  </div>
                  <span className="text-2xl font-bold text-slate-100">{item.step}</span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Roles */}
        <div className="mt-12 sm:mt-16">
          <div className="mb-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Роли пользователей</p>
            <h2 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">Каждый видит своё</h2>
          </div>
          <div className="grid gap-3 sm:gap-4 sm:grid-cols-2 md:grid-cols-3">
            {[
              {
                role: "Клиент",
                badge: "bg-slate-100 text-slate-700",
                dot: "bg-slate-400",
                desc: "Создаёт заявки, видит статус своих обращений и историю.",
                features: ["Создание заявок", "Выбор категории", "Отслеживание статуса"],
              },
              {
                role: "Исполнитель",
                badge: "bg-blue-50 text-blue-700",
                dot: "bg-blue-500",
                desc: "Получает назначенные заявки и закрывает их по завершении работы.",
                features: ["Список назначенных заявок", "Смена статуса", "Просмотр деталей"],
              },
              {
                role: "Администратор",
                badge: "bg-violet-50 text-violet-700",
                dot: "bg-violet-500",
                desc: "Управляет категориями, пользователями и видит все заявки системы.",
                features: ["Все заявки системы", "Управление категориями", "Управление пользователями"],
              },
            ].map((r) => (
              <div key={r.role} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="mb-4">
                  <span className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${r.badge}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${r.dot}`} />
                    {r.role}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-slate-500">{r.desc}</p>
                <ul className="mt-4 space-y-1.5">
                  {r.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-xs text-slate-600">
                      <svg className="h-3.5 w-3.5 flex-shrink-0 text-emerald-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-12 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm text-center sm:mt-16 sm:p-8">
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">Готовы начать?</h2>
          <p className="mt-2 text-sm text-slate-500">Войдите в систему или просмотрите данные демо-аккаунтов</p>
          <div className="mt-4 flex flex-col gap-2 sm:mt-5 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-3">
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-6 py-2.5 text-sm font-medium text-slate-800 shadow-sm transition-colors hover:bg-slate-50"
            >
              Войти в систему
            </Link>
            <Link
              href="/demo"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-6 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Данные для входа
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white">
        <div className="mx-auto flex min-h-[48px] max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 md:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-5 w-5 items-center justify-center rounded bg-slate-900">
              <svg className="h-3 w-3 text-white" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 0 1 0 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a3 3 0 0 1 0-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375Z" />
              </svg>
            </div>
            <span className="text-xs font-medium text-slate-500">Ticket Router</span>
          </div>
          <p className="text-xs text-slate-400">Дипломный проект</p>
        </div>
      </footer>
    </div>
  );
}
