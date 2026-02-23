"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { z } from "zod";

const schema = z.object({
  login: z.string().min(1),
  password: z.string().min(1),
});

type FormState = { error?: string };

export function LoginForm() {
  const router = useRouter();
  const [state, setState] = useState<FormState>({});
  const [pending, startTransition] = useTransition();

  async function handleSubmit(formData: FormData) {
    const raw = Object.fromEntries(formData.entries());
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      setState({ error: "Заполните логин и пароль" });
      return;
    }

    startTransition(async () => {
      const res = await fetch("/api/login", {
        method: "POST",
        body: JSON.stringify(parsed.data),
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setState({ error: body.message || "Неверный логин или пароль" });
        return;
      }

      router.replace("/dashboard");
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      {state.error ? (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
          <svg className="mt-0.5 h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
          </svg>
          {state.error}
        </div>
      ) : null}

      <div>
        <label htmlFor="login" className="mb-1.5 block text-sm font-medium text-slate-700">Логин</label>
        <input
          id="login"
          name="login"
          autoComplete="username"
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 transition-colors focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
          placeholder="username"
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">Пароль</label>
        <input
          id="password"
          type="password"
          name="password"
          autoComplete="current-password"
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 transition-colors focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
          placeholder="••••••"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-60"
      >
        {pending ? "Вход..." : "Войти в систему"}
      </button>
    </form>
  );
}
