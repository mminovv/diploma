"use client";

import { useState, useTransition, useEffect } from "react";
import type { TicketRow } from "@/lib/data";
import type { Role } from "@/lib/auth";
import { useRouter } from "next/navigation";

// ─── Types ───────────────────────────────────────────────────────────────────

type UserDirectoryItem = {
  id: string;
  fullName: string;
  role: Role;
  login: string;
  createdAt: number | Date | null;
};

export type DashboardProps = {
  user: { id: string; fullName: string; role: Role; login: string };
  categories: { id: string; name: string; defaultExecutor: { id: string; fullName: string } | null }[];
  tickets: TicketRow[];
  executors: { id: string; fullName: string }[];
  userDirectory?: UserDirectoryItem[];
};

type View = "tickets" | "categories" | "users";

// ─── Icons ───────────────────────────────────────────────────────────────────

function TicketIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 0 1 0 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a3 3 0 0 1 0-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375Z" />
    </svg>
  );
}

function FolderIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z" />
    </svg>
  );
}

function UsersIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
    </svg>
  );
}

function PlusIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}

function XIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
    </svg>
  );
}

function LogOutIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75" />
    </svg>
  );
}

function CheckCircleIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
  );
}

function AlertIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
    </svg>
  );
}

function MenuIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
    </svg>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatDate(ts: number | Date | string | null | undefined): string {
  if (!ts && ts !== 0) return "—";
  let date: Date;
  if (ts instanceof Date) {
    date = ts;
  } else if (typeof ts === "string") {
    date = new Date(ts);
  } else {
    date = new Date(ts > 1e10 ? ts : ts * 1000);
  }
  return isNaN(date.getTime()) ? "—" : date.toLocaleDateString("ru-RU", { day: "2-digit", month: "short", year: "numeric" });
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("");
}

// ─── Badges ──────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: "new" | "done" }) {
  if (status === "done") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        Выполнена
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
      Новая
    </span>
  );
}

function RoleBadge({ role }: { role: string }) {
  const map: Record<string, string> = {
    admin: "bg-violet-50 text-violet-700 ring-violet-600/20",
    executor: "bg-blue-50 text-blue-700 ring-blue-600/20",
    client: "bg-slate-100 text-slate-600 ring-slate-400/20",
  };
  const labels: Record<string, string> = {
    admin: "Администратор",
    executor: "Исполнитель",
    client: "Клиент",
  };
  return (
    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${map[role] ?? map.client}`}>
      {labels[role] ?? role}
    </span>
  );
}

// ─── Small reusable atoms ─────────────────────────────────────────────────────

function Avatar({ name, size = "sm" }: { name: string; size?: "sm" | "md" }) {
  const sz = size === "md" ? "h-9 w-9 text-sm" : "h-7 w-7 text-xs";
  return (
    <div className={`flex flex-shrink-0 items-center justify-center rounded-full bg-slate-200 font-semibold text-slate-700 ${sz}`}>
      {getInitials(name)}
    </div>
  );
}

function ErrorAlert({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
      <AlertIcon className="mt-0.5 h-4 w-4 flex-shrink-0" />
      {message}
    </div>
  );
}

function SuccessAlert({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700">
      <CheckCircleIcon className="h-4 w-4 flex-shrink-0" />
      {message}
    </div>
  );
}

const inputCls =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 transition-colors focus:border-slate-400 focus:ring-2 focus:ring-slate-100";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
      {children}
    </div>
  );
}

// ─── Stats Card ───────────────────────────────────────────────────────────────

function StatsCard({
  label,
  value,
  sub,
  icon,
}: {
  label: string;
  value: number;
  sub?: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:mt-1.5 sm:text-3xl">{value}</p>
          {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
        </div>
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 sm:h-10 sm:w-10">
          {icon}
        </div>
      </div>
    </div>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────

function Modal({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative w-full max-h-[90vh] overflow-y-auto rounded-t-2xl border border-gray-200 bg-white shadow-2xl sm:max-w-lg sm:rounded-2xl">
        <div className="flex items-start justify-between border-b border-gray-100 px-4 py-4 sm:px-6 sm:py-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-slate-400">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="ml-4 flex-shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <XIcon />
          </button>
        </div>
        <div className="px-4 py-4 sm:px-6 sm:py-5">{children}</div>
      </div>
    </div>
  );
}

// ─── Create Ticket Modal ──────────────────────────────────────────────────────

function CreateTicketModal({
  categories,
  onClose,
  onSuccess,
}: {
  categories: DashboardProps["categories"];
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError("");
    startTransition(async () => {
      const res = await fetch("/api/tickets", { method: "POST", body: fd });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.message || "Ошибка при создании заявки");
        return;
      }
      onSuccess();
    });
  }

  return (
    <Modal title="Создать заявку" subtitle="Опишите проблему — исполнитель назначится автоматически" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <ErrorAlert message={error} />}
        <Field label="Тема заявки">
          <input name="title" required className={inputCls} placeholder="Не работает принтер" />
        </Field>
        <Field label="Описание">
          <textarea
            name="description"
            required
            rows={3}
            className={`${inputCls} resize-none`}
            placeholder="Подробно опишите ситуацию..."
          />
        </Field>
        <Field label="Категория">
          <select name="categoryId" required className={inputCls}>
            <option value="">Выберите категорию</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Отмена
          </button>
          <button
            type="submit"
            disabled={pending}
            className="flex-1 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
          >
            {pending ? "Создание..." : "Создать заявку"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ─── Ticket Card (mobile view) ────────────────────────────────────────────────

function TicketCard({
  ticket: t,
  user,
  updating,
  onToggle,
}: {
  ticket: TicketRow;
  user: DashboardProps["user"];
  updating: string | null;
  onToggle: (id: string, status: "new" | "done") => void;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-medium text-slate-900 truncate">{t.title}</p>
          <p className="mt-0.5 text-xs text-slate-400 line-clamp-2">{t.description}</p>
        </div>
        <StatusBadge status={t.status} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
          {t.category.name}
        </span>
        {user.role !== "client" && (
          <span className="flex items-center gap-1">
            <Avatar name={t.client.fullName} />
            <span>{t.client.fullName}</span>
          </span>
        )}
        {t.executor?.fullName && (
          <span className="flex items-center gap-1">
            <div className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-semibold text-blue-700">
              {getInitials(t.executor.fullName)}
            </div>
            <span>{t.executor.fullName}</span>
          </span>
        )}
        <span>{formatDate(t.createdAt)}</span>
      </div>
      {user.role !== "client" && (
        <div className="mt-3 border-t border-gray-100 pt-3">
          <button
            onClick={() => onToggle(t.id, t.status)}
            disabled={updating === t.id}
            className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-wait disabled:opacity-40"
          >
            {updating === t.id ? "..." : t.status === "new" ? "Закрыть заявку" : "Открыть заявку"}
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Tickets Panel ────────────────────────────────────────────────────────────

function TicketsPanel({
  tickets,
  user,
  categories,
  onRefresh,
}: {
  tickets: TicketRow[];
  user: DashboardProps["user"];
  categories: DashboardProps["categories"];
  onRefresh: () => void;
}) {
  const [showCreate, setShowCreate] = useState(false);
  const [filter, setFilter] = useState<"all" | "new" | "done">("all");
  const [updating, setUpdating] = useState<string | null>(null);

  const filtered = tickets.filter((t) => filter === "all" || t.status === filter);
  const total = tickets.length;
  const newCount = tickets.filter((t) => t.status === "new").length;
  const doneCount = tickets.filter((t) => t.status === "done").length;

  async function toggleStatus(id: string, current: "new" | "done") {
    setUpdating(id);
    try {
      await fetch(`/api/tickets/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: current === "new" ? "done" : "new" }),
      });
      onRefresh();
    } finally {
      setUpdating(null);
    }
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <StatsCard
          label="Всего заявок"
          value={total}
          icon={<TicketIcon className="h-5 w-5" />}
        />
        <StatsCard
          label="Открытые"
          value={newCount}
          sub="Ожидают исполнения"
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          }
        />
        <StatsCard
          label="Выполнено"
          value={doneCount}
          sub={total > 0 ? `${Math.round((doneCount / total) * 100)}% завершено` : undefined}
          icon={<CheckCircleIcon className="h-5 w-5" />}
        />
      </div>

      {/* Table */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-gray-100 px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5 sm:py-3.5">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              {user.role === "client" ? "Мои заявки" : user.role === "executor" ? "Назначенные заявки" : "Все заявки"}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">{filtered.length} из {total}</p>
          </div>
          <div className="flex items-center gap-2">
            {/* Filter tabs */}
            <div className="flex rounded-lg border border-gray-200 bg-slate-50 p-0.5">
              {(["all", "new", "done"] as const).map((key) => (
                <button
                  key={key}
                  onClick={() => setFilter(key)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors sm:px-3 ${
                    filter === key ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {key === "all" ? "Все" : key === "new" ? "Новые" : "Выполнены"}
                </button>
              ))}
            </div>
            {user.role === "client" && (
              <button
                onClick={() => setShowCreate(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800"
              >
                <PlusIcon className="h-3.5 w-3.5" />
                Создать
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
              <TicketIcon className="h-5 w-5 text-slate-400" />
            </div>
            <p className="mt-3 text-sm font-medium text-slate-600">Заявок нет</p>
            <p className="mt-1 text-xs text-slate-400">
              {user.role === "client" ? "Нажмите «Создать» чтобы добавить заявку" : "Здесь будут отображаться заявки"}
            </p>
          </div>
        ) : (
          <>
            {/* Mobile card view */}
            <div className="space-y-3 p-3 sm:hidden">
              {filtered.map((t) => (
                <TicketCard
                  key={t.id}
                  ticket={t}
                  user={user}
                  updating={updating}
                  onToggle={toggleStatus}
                />
              ))}
            </div>

            {/* Desktop table view */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-slate-50/50">
                    <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">Заявка</th>
                    <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">Категория</th>
                    {user.role !== "client" && (
                      <th className="hidden lg:table-cell px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">Клиент</th>
                    )}
                    <th className="hidden md:table-cell px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">Исполнитель</th>
                    <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">Статус</th>
                    <th className="hidden lg:table-cell px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">Дата</th>
                    {user.role !== "client" && (
                      <th className="px-5 py-3" />
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.map((t) => (
                    <tr key={t.id} className="group transition-colors hover:bg-slate-50/50">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-900">{t.title}</p>
                        <p className="mt-0.5 max-w-[200px] truncate text-xs text-slate-400">{t.description}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                          {t.category.name}
                        </span>
                      </td>
                      {user.role !== "client" && (
                        <td className="hidden lg:table-cell px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <Avatar name={t.client.fullName} />
                            <span className="text-slate-700">{t.client.fullName}</span>
                          </div>
                        </td>
                      )}
                      <td className="hidden md:table-cell px-5 py-3.5">
                        {t.executor?.fullName ? (
                          <div className="flex items-center gap-2">
                            <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700">
                              {getInitials(t.executor.fullName)}
                            </div>
                            <span className="text-slate-700">{t.executor.fullName}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={t.status} />
                      </td>
                      <td className="hidden lg:table-cell px-5 py-3.5 text-xs text-slate-400">{formatDate(t.createdAt)}</td>
                      {user.role !== "client" && (
                        <td className="px-5 py-3.5">
                          <button
                            onClick={() => toggleStatus(t.id, t.status)}
                            disabled={updating === t.id}
                            className="rounded-lg border border-gray-200 px-2.5 py-1 text-xs font-medium text-slate-600 opacity-0 transition-all group-hover:opacity-100 hover:bg-slate-50 disabled:cursor-wait disabled:opacity-40"
                          >
                            {updating === t.id ? "..." : t.status === "new" ? "Закрыть" : "Открыть"}
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {showCreate && (
        <CreateTicketModal
          categories={categories}
          onClose={() => setShowCreate(false)}
          onSuccess={() => {
            setShowCreate(false);
            onRefresh();
          }}
        />
      )}
    </div>
  );
}

// ─── Categories Panel ─────────────────────────────────────────────────────────

function CategoriesPanel({
  categories,
  executors,
  onRefresh,
}: {
  categories: DashboardProps["categories"];
  executors: DashboardProps["executors"];
  onRefresh: () => void;
}) {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setError("");
    setSuccess(false);
    startTransition(async () => {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          defaultExecutorId: fd.get("defaultExecutorId") || undefined,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.message || "Ошибка");
        return;
      }
      form.reset();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      onRefresh();
    });
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-3">
      {/* List */}
      <div className="lg:col-span-2 rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-4 py-3 sm:px-5 sm:py-4">
          <h2 className="text-sm font-semibold text-slate-900">Категории заявок</h2>
          <p className="mt-0.5 text-xs text-slate-400">{categories.length} категорий</p>
        </div>

        {categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
              <FolderIcon className="h-5 w-5 text-slate-400" />
            </div>
            <p className="mt-3 text-sm font-medium text-slate-600">Нет категорий</p>
            <p className="mt-1 text-xs text-slate-400">Добавьте первую категорию</p>
          </div>
        ) : (
          <>
            {/* Mobile card view */}
            <div className="space-y-3 p-3 sm:hidden">
              {categories.map((c) => (
                <div key={c.id} className="rounded-xl border border-gray-100 bg-slate-50 p-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-slate-200">
                      <FolderIcon className="h-3.5 w-3.5 text-slate-500" />
                    </div>
                    <span className="font-medium text-sm text-slate-900">{c.name}</span>
                  </div>
                  <div className="mt-2 text-xs text-slate-500">
                    {c.defaultExecutor ? (
                      <div className="flex items-center gap-1.5">
                        <div className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-semibold text-blue-700">
                          {getInitials(c.defaultExecutor.fullName)}
                        </div>
                        <span>{c.defaultExecutor.fullName}</span>
                      </div>
                    ) : (
                      <span className="text-slate-400">Исполнитель не назначен</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop table view */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-slate-50/50">
                    <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">Название</th>
                    <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">Исполнитель по умолчанию</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {categories.map((c) => (
                    <tr key={c.id} className="transition-colors hover:bg-slate-50/50">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-slate-100">
                            <FolderIcon className="h-3.5 w-3.5 text-slate-500" />
                          </div>
                          <span className="font-medium text-slate-900">{c.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        {c.defaultExecutor ? (
                          <div className="flex items-center gap-2">
                            <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700">
                              {getInitials(c.defaultExecutor.fullName)}
                            </div>
                            <span className="text-slate-600">{c.defaultExecutor.fullName}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-xs">Не назначен</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Form */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-4 py-3 sm:px-5 sm:py-4">
          <h2 className="text-sm font-semibold text-slate-900">Новая категория</h2>
          <p className="mt-0.5 text-xs text-slate-400">Добавьте категорию заявок</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 p-4 sm:p-5">
          {error && <ErrorAlert message={error} />}
          {success && <SuccessAlert message="Категория создана" />}
          <Field label="Название категории">
            <input name="name" required className={inputCls} placeholder="IT-поддержка" />
          </Field>
          <Field label="Исполнитель по умолчанию">
            <select name="defaultExecutorId" className={inputCls}>
              <option value="">Не назначен</option>
              {executors.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.fullName}
                </option>
              ))}
            </select>
          </Field>
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
          >
            {pending ? "Создание..." : "Создать категорию"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ─── Users Panel ──────────────────────────────────────────────────────────────

function UsersPanel({
  userDirectory,
  onRefresh,
}: {
  userDirectory: UserDirectoryItem[];
  onRefresh: () => void;
}) {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setError("");
    setSuccess(false);
    startTransition(async () => {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fd.get("fullName"),
          role: fd.get("role"),
          login: fd.get("login"),
          password: fd.get("password"),
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.message || "Ошибка");
        return;
      }
      form.reset();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      onRefresh();
    });
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-3">
      {/* Table */}
      <div className="lg:col-span-2 rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-4 py-3 sm:px-5 sm:py-4">
          <h2 className="text-sm font-semibold text-slate-900">Пользователи системы</h2>
          <p className="mt-0.5 text-xs text-slate-400">{userDirectory.length} пользователей</p>
        </div>

        {userDirectory.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
              <UsersIcon className="h-5 w-5 text-slate-400" />
            </div>
            <p className="mt-3 text-sm font-medium text-slate-600">Нет пользователей</p>
          </div>
        ) : (
          <>
            {/* Mobile card view */}
            <div className="space-y-3 p-3 sm:hidden">
              {userDirectory.map((u) => (
                <div key={u.id} className="rounded-xl border border-gray-100 bg-slate-50 p-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={u.fullName} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm text-slate-900 truncate">{u.fullName}</p>
                      <p className="font-mono text-xs text-slate-400 truncate">{u.login}</p>
                    </div>
                    <RoleBadge role={u.role} />
                  </div>
                  <div className="mt-2 text-xs text-slate-400 pl-[46px]">
                    {formatDate(u.createdAt)}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop table view */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-slate-50/50">
                    <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">Пользователь</th>
                    <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">Логин</th>
                    <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">Роль</th>
                    <th className="hidden md:table-cell px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-400">Зарегистрирован</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {userDirectory.map((u) => (
                    <tr key={u.id} className="transition-colors hover:bg-slate-50/50">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={u.fullName} size="md" />
                          <span className="font-medium text-slate-900">{u.fullName}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="font-mono text-xs text-slate-500">{u.login}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <RoleBadge role={u.role} />
                      </td>
                      <td className="hidden md:table-cell px-5 py-3.5 text-xs text-slate-400">{formatDate(u.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Form */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-4 py-3 sm:px-5 sm:py-4">
          <h2 className="text-sm font-semibold text-slate-900">Новый пользователь</h2>
          <p className="mt-0.5 text-xs text-slate-400">Добавьте пользователя в систему</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 p-4 sm:p-5">
          {error && <ErrorAlert message={error} />}
          {success && <SuccessAlert message="Пользователь создан" />}
          <Field label="ФИО">
            <input name="fullName" required className={inputCls} placeholder="Иванов Иван Иванович" />
          </Field>
          <Field label="Роль">
            <select name="role" required className={inputCls}>
              <option value="client">Клиент</option>
              <option value="executor">Исполнитель</option>
              <option value="admin">Администратор</option>
            </select>
          </Field>
          <Field label="Логин">
            <input name="login" required className={inputCls} placeholder="username" />
          </Field>
          <Field label="Пароль">
            <input
              type="password"
              name="password"
              required
              minLength={6}
              className={inputCls}
              placeholder="Минимум 6 символов"
            />
          </Field>
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
          >
            {pending ? "Создание..." : "Создать пользователя"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

function Sidebar({
  user,
  view,
  onViewChange,
  onLogout,
  loggingOut,
  mobileOpen,
  onMobileClose,
}: {
  user: DashboardProps["user"];
  view: View;
  onViewChange: (v: View) => void;
  onLogout: () => void;
  loggingOut: boolean;
  mobileOpen: boolean;
  onMobileClose: () => void;
}) {
  const navItems: { id: View; label: string; icon: React.ReactNode; roles: string[] }[] = [
    { id: "tickets" as View, label: "Заявки", icon: <TicketIcon />, roles: ["client", "executor", "admin"] },
    { id: "categories" as View, label: "Категории", icon: <FolderIcon />, roles: ["admin"] },
    { id: "users" as View, label: "Пользователи", icon: <UsersIcon />, roles: ["admin"] },
  ].filter((item) => item.roles.includes(user.role));

  // Lock body scroll when mobile sidebar is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [mobileOpen]);

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-[14px]">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-slate-900">
            <TicketIcon className="h-4 w-4 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900">Ticket Router</p>
            <p className="text-[11px] text-slate-400">Система заявок</p>
          </div>
        </div>
        {/* Close button for mobile */}
        <button
          onClick={onMobileClose}
          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 md:hidden"
        >
          <XIcon className="h-5 w-5" />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-2 pt-3">
        <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-400">Меню</p>
        <div className="space-y-0.5">
          {navItems.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onViewChange(item.id);
                  onMobileClose();
                }}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <span className={active ? "text-white" : "text-slate-400"}>{item.icon}</span>
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* User */}
      <div className="border-t border-gray-100 p-3">
        <div className="mb-1 flex items-center gap-2.5 rounded-lg px-3 py-2">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700">
            {getInitials(user.fullName)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-900">{user.fullName}</p>
            <p className="truncate text-[11px] text-slate-400">{user.login}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
        >
          <LogOutIcon />
          {loggingOut ? "Выход..." : "Выйти"}
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-[230px] flex-shrink-0 flex-col border-r border-gray-200 bg-white">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" onClick={onMobileClose} />
          <aside className="relative flex h-full w-[280px] max-w-[85vw] flex-col bg-white shadow-2xl animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}

// ─── Dashboard (root) ─────────────────────────────────────────────────────────

export function Dashboard({
  user,
  categories,
  tickets,
  executors,
  userDirectory = [],
}: DashboardProps) {
  const router = useRouter();
  const [view, setView] = useState<View>("tickets");
  const [loggingOut, startLogout] = useTransition();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function handleLogout() {
    startLogout(async () => {
      await fetch("/api/logout", { method: "POST" });
      router.replace("/login");
    });
  }

  const viewTitles: Record<View, string> = {
    tickets: "Заявки",
    categories: "Категории",
    users: "Пользователи",
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar
        user={user}
        view={view}
        onViewChange={setView}
        onLogout={handleLogout}
        loggingOut={loggingOut}
        mobileOpen={sidebarOpen}
        onMobileClose={() => setSidebarOpen(false)}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex h-14 flex-shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            {/* Mobile hamburger */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 md:hidden"
            >
              <MenuIcon />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="hidden sm:inline text-slate-400">Дашборд</span>
              <span className="hidden sm:inline text-slate-300">/</span>
              <span className="font-medium text-slate-900">{viewTitles[view]}</span>
            </div>
          </div>
          <RoleBadge role={user.role} />
        </header>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-6">
          {view === "tickets" && (
            <TicketsPanel
              tickets={tickets}
              user={user}
              categories={categories}
              onRefresh={() => router.refresh()}
            />
          )}
          {view === "categories" && user.role === "admin" && (
            <CategoriesPanel
              categories={categories}
              executors={executors}
              onRefresh={() => router.refresh()}
            />
          )}
          {view === "users" && user.role === "admin" && (
            <UsersPanel
              userDirectory={userDirectory}
              onRefresh={() => router.refresh()}
            />
          )}
        </main>
      </div>
    </div>
  );
}
