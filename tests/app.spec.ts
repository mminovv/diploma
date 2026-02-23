import { test, expect, type Page } from "@playwright/test";

const BASE = "http://localhost:3000";

// ─── helpers ────────────────────────────────────────────────────────────────

async function login(page: Page, login: string, password: string) {
  await page.goto(`${BASE}/login`);
  await page.getByLabel("Логин").fill(login);
  await page.getByLabel("Пароль").fill(password);
  await page.getByRole("button", { name: /войти/i }).click();
  await page.waitForURL(`${BASE}/dashboard`, { timeout: 10000 });
}

async function logout(page: Page) {
  await page.getByRole("button", { name: /выйти/i }).click();
  await page.waitForURL(`${BASE}/login`, { timeout: 5000 });
}

// ─── Landing page ────────────────────────────────────────────────────────────

test("landing page загружается и показывает данные", async ({ page }) => {
  await page.goto(BASE);
  await expect(page).toHaveTitle(/Ticket Router/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  // Navbar
  await expect(page.getByRole("link", { name: /войти/i })).toBeVisible();
  // Stats block (реальные числа из БД)
  await expect(page.getByText("Заявок в системе")).toBeVisible();
  await expect(page.getByText("Категорий")).toBeVisible();
  await expect(page.getByText("Пользователей")).toBeVisible();
});

test("landing: кнопки ведут на нужные страницы", async ({ page }) => {
  await page.goto(BASE);
  await page.getByRole("link", { name: /войти/i }).first().click();
  await expect(page).toHaveURL(`${BASE}/login`);
});

// ─── Login ───────────────────────────────────────────────────────────────────

test("страница входа отображается корректно", async ({ page }) => {
  await page.goto(`${BASE}/login`);
  await expect(page.getByLabel("Логин")).toBeVisible();
  await expect(page.getByLabel("Пароль")).toBeVisible();
  await expect(page.getByRole("button", { name: /войти/i })).toBeVisible();
});

test("вход с неверными данными показывает ошибку", async ({ page }) => {
  await page.goto(`${BASE}/login`);
  await page.getByLabel("Логин").fill("wronguser");
  await page.getByLabel("Пароль").fill("wrongpass");
  await page.getByRole("button", { name: /войти/i }).click();
  await expect(page.getByText(/ошибка|неверн/i)).toBeVisible({ timeout: 5000 });
  await expect(page).toHaveURL(`${BASE}/login`);
});

test("пустой логин показывает ошибку", async ({ page }) => {
  await page.goto(`${BASE}/login`);
  await page.getByRole("button", { name: /войти/i }).click();
  await expect(page.getByText(/заполните/i)).toBeVisible({ timeout: 3000 });
});

// ─── Client flow ─────────────────────────────────────────────────────────────

test("клиент: вход и просмотр дашборда", async ({ page }) => {
  await login(page, "client", "client123");
  await expect(page.getByText("Иван Петров")).toBeVisible();
  // Статистика
  await expect(page.getByText("Всего заявок")).toBeVisible();
  await expect(page.getByText("Открытые")).toBeVisible();
  await expect(page.getByText("Выполнено")).toBeVisible();
});

test("клиент: видит только кнопку 'Создать заявку'", async ({ page }) => {
  await login(page, "client", "client123");
  await expect(page.getByRole("button", { name: /создать/i })).toBeVisible();
  // Нет вкладок Категории и Пользователи
  await expect(page.getByRole("button", { name: /категории/i })).not.toBeVisible();
  await expect(page.getByRole("button", { name: /пользователи/i })).not.toBeVisible();
});

test("клиент: создание заявки", async ({ page }) => {
  await login(page, "client", "client123");
  await page.getByRole("button", { name: /создать/i }).click();

  // Модалка открылась
  await expect(page.getByRole("heading", { name: /создать заявку/i })).toBeVisible();

  await page.getByPlaceholder(/кратко опишите/i).fill("Тестовая заявка из Playwright");
  await page.getByPlaceholder(/подробно/i).fill("Описание тестовой заявки");
  await page.locator("select[name=categoryId]").selectOption({ index: 1 });
  await page.getByRole("button", { name: /создать заявку/i }).click();

  // Модалка закрылась
  await expect(page.getByRole("heading", { name: /создать заявку/i })).not.toBeVisible({ timeout: 5000 });
  // Заявка появилась в списке
  await expect(page.getByText("Тестовая заявка из Playwright")).toBeVisible({ timeout: 8000 });
});

test("клиент: нельзя создать заявку без заполнения полей", async ({ page }) => {
  await login(page, "client", "client123");
  await page.getByRole("button", { name: /создать/i }).click();
  await expect(page.getByRole("heading", { name: /создать заявку/i })).toBeVisible();
  // Жмём submit без заполнения
  await page.getByRole("button", { name: /создать заявку/i }).click();
  // Модалка должна остаться открытой (браузерная валидация)
  await expect(page.getByRole("heading", { name: /создать заявку/i })).toBeVisible();
});

test("клиент: закрытие модалки по кнопке Отмена", async ({ page }) => {
  await login(page, "client", "client123");
  await page.getByRole("button", { name: /создать/i }).click();
  await expect(page.getByRole("heading", { name: /создать заявку/i })).toBeVisible();
  await page.getByRole("button", { name: /отмена/i }).click();
  await expect(page.getByRole("heading", { name: /создать заявку/i })).not.toBeVisible();
});

test("клиент: выход из системы", async ({ page }) => {
  await login(page, "client", "client123");
  await logout(page);
  await expect(page).toHaveURL(`${BASE}/login`);
});

// ─── Executor flow ────────────────────────────────────────────────────────────

test("исполнитель: вход и просмотр назначенных заявок", async ({ page }) => {
  await login(page, "executor", "exec123");
  await expect(page.getByText("Алексей Смирнов")).toBeVisible();
  await expect(page.getByText(/назначенные заявки/i)).toBeVisible();
});

test("исполнитель: нет кнопки создать заявку", async ({ page }) => {
  await login(page, "executor", "exec123");
  await expect(page.getByRole("button", { name: /создать заявку/i })).not.toBeVisible();
});

test("исполнитель: может изменить статус заявки", async ({ page }) => {
  await login(page, "executor", "exec123");

  // Находим строку с новой заявкой и ховеримся
  const row = page.locator("tr").filter({ hasText: "Новая" }).first();
  await row.hover();

  const closeBtn = row.getByRole("button", { name: /закрыть/i });
  await expect(closeBtn).toBeVisible({ timeout: 3000 });
  await closeBtn.click();

  // Статус обновился
  await expect(row.getByText(/выполнена/i)).toBeVisible({ timeout: 8000 });
});

// ─── Admin flow ───────────────────────────────────────────────────────────────

test("админ: вход и просмотр всех заявок", async ({ page }) => {
  await login(page, "admin", "admin123");
  await expect(page.getByText("Андрей Морозов")).toBeVisible();
  await expect(page.getByText(/все заявки/i)).toBeVisible();
  // Видит заявки разных клиентов
  await expect(page.getByText("Иван Петров").first()).toBeVisible();
});

test("админ: переход в раздел Категории", async ({ page }) => {
  await login(page, "admin", "admin123");
  await page.getByRole("button", { name: /категории/i }).click();
  await expect(page.getByText("Категории заявок")).toBeVisible();
  await expect(page.getByText("IT-оборудование")).toBeVisible();
  await expect(page.getByText("Программное обеспечение")).toBeVisible();
});

test("админ: создание новой категории", async ({ page }) => {
  await login(page, "admin", "admin123");
  await page.getByRole("button", { name: /категории/i }).click();

  await page.getByPlaceholder(/IT-поддержка/i).fill("Безопасность");
  await page.getByRole("button", { name: /создать категорию/i }).click();

  await expect(page.getByText("Категория создана")).toBeVisible({ timeout: 5000 });
  await expect(page.getByText("Безопасность")).toBeVisible({ timeout: 8000 });
});

test("админ: нельзя создать дублирующую категорию", async ({ page }) => {
  await login(page, "admin", "admin123");
  await page.getByRole("button", { name: /категории/i }).click();

  await page.getByPlaceholder(/IT-поддержка/i).fill("IT-оборудование");
  await page.getByRole("button", { name: /создать категорию/i }).click();

  await expect(page.getByText(/уже существует/i)).toBeVisible({ timeout: 5000 });
});

test("админ: переход в раздел Пользователи", async ({ page }) => {
  await login(page, "admin", "admin123");
  await page.getByRole("button", { name: /пользователи/i }).click();
  await expect(page.getByText("Пользователи системы")).toBeVisible();
  await expect(page.getByText("Алексей Смирнов")).toBeVisible();
  await expect(page.getByText("Иван Петров")).toBeVisible();
});

test("админ: создание нового пользователя", async ({ page }) => {
  await login(page, "admin", "admin123");
  await page.getByRole("button", { name: /пользователи/i }).click();

  await page.getByPlaceholder(/Иванов Иван/i).fill("Тест Тестов");
  await page.getByPlaceholder(/username/i).fill("testuser_pw");
  await page.getByPlaceholder(/Минимум 6 символов/i).fill("testpass");
  await page.getByRole("button", { name: /создать пользователя/i }).click();

  await expect(page.getByText("Пользователь создан")).toBeVisible({ timeout: 5000 });
  await expect(page.getByText("Тест Тестов")).toBeVisible({ timeout: 8000 });
});

test("админ: нельзя создать пользователя с занятым логином", async ({ page }) => {
  await login(page, "admin", "admin123");
  await page.getByRole("button", { name: /пользователи/i }).click();

  await page.getByPlaceholder(/Иванов Иван/i).fill("Дубль Клиент");
  await page.getByPlaceholder(/username/i).fill("client");
  await page.getByPlaceholder(/Минимум 6 символов/i).fill("pass123");
  await page.getByRole("button", { name: /создать пользователя/i }).click();

  await expect(page.getByText(/уже занят/i)).toBeVisible({ timeout: 5000 });
});

// ─── Auth guard ───────────────────────────────────────────────────────────────

test("неавторизованный пользователь редиректится с /dashboard на /login", async ({ page }) => {
  await page.goto(`${BASE}/dashboard`);
  await expect(page).toHaveURL(`${BASE}/login`);
});

test("demo страница отображается", async ({ page }) => {
  await page.goto(`${BASE}/demo`);
  await expect(page.getByText(/client/)).toBeVisible();
  await expect(page.getByText(/executor/)).toBeVisible();
  await expect(page.getByText(/admin/)).toBeVisible();
  await expect(page.getByRole("link", { name: /перейти к входу/i })).toBeVisible();
});
