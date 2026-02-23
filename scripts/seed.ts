import "dotenv/config";
import { db } from "@/db/client";
import { categories, tickets, users } from "@/db/schema";
import bcrypt from "bcryptjs";

async function main() {
  const client = db as any;

  // ── Очистка ──────────────────────────────────────────────────────────────
  console.log("Очищаем базу...");
  await client.delete(tickets);
  await client.delete(categories);
  await client.delete(users);

  // ── Пользователи ─────────────────────────────────────────────────────────
  console.log("Создаём пользователей...");

  const hash = (pw: string) => bcrypt.hash(pw, 10);

  const [admin] = await client.insert(users).values({
    fullName: "Андрей Морозов",
    role: "admin",
    login: "admin",
    passwordHash: await hash("admin123"),
  }).returning({ id: users.id });

  const [exec1] = await client.insert(users).values({
    fullName: "Алексей Смирнов",
    role: "executor",
    login: "executor",
    passwordHash: await hash("exec123"),
  }).returning({ id: users.id });

  const [exec2] = await client.insert(users).values({
    fullName: "Наталья Фёдорова",
    role: "executor",
    login: "executor2",
    passwordHash: await hash("exec123"),
  }).returning({ id: users.id });

  const [exec3] = await client.insert(users).values({
    fullName: "Дмитрий Волков",
    role: "executor",
    login: "executor3",
    passwordHash: await hash("exec123"),
  }).returning({ id: users.id });

  const [client1] = await client.insert(users).values({
    fullName: "Иван Петров",
    role: "client",
    login: "client",
    passwordHash: await hash("client123"),
  }).returning({ id: users.id });

  const [client2] = await client.insert(users).values({
    fullName: "Анна Козлова",
    role: "client",
    login: "client2",
    passwordHash: await hash("client123"),
  }).returning({ id: users.id });

  const [client3] = await client.insert(users).values({
    fullName: "Сергей Новиков",
    role: "client",
    login: "client3",
    passwordHash: await hash("client123"),
  }).returning({ id: users.id });

  // ── Категории ─────────────────────────────────────────────────────────────
  console.log("Создаём категории...");

  const [catIT] = await client.insert(categories).values({
    name: "IT-оборудование",
    defaultExecutorId: exec1.id,
  }).returning({ id: categories.id });

  const [catSoft] = await client.insert(categories).values({
    name: "Программное обеспечение",
    defaultExecutorId: exec3.id,
  }).returning({ id: categories.id });

  const [catNet] = await client.insert(categories).values({
    name: "Сеть и интернет",
    defaultExecutorId: exec1.id,
  }).returning({ id: categories.id });

  const [catHoz] = await client.insert(categories).values({
    name: "Хозяйственные вопросы",
    defaultExecutorId: exec2.id,
  }).returning({ id: categories.id });

  const [catOther] = await client.insert(categories).values({
    name: "Прочее",
    defaultExecutorId: null,
  }).returning({ id: categories.id });

  // ── Тикеты ───────────────────────────────────────────────────────────────
  console.log("Создаём заявки...");

  await client.insert(tickets).values([
    {
      title: "Не работает принтер",
      description: "Принтер HP LaserJet в кабинете 301 не печатает. Горит красный индикатор ошибки.",
      status: "new",
      clientId: client1.id,
      executorId: exec1.id,
      categoryId: catIT.id,
    },
    {
      title: "Сломался монитор",
      description: "Монитор мигает и периодически гаснет. Нужна замена или ремонт.",
      status: "done",
      clientId: client1.id,
      executorId: exec1.id,
      categoryId: catIT.id,
    },
    {
      title: "Не устанавливается Microsoft Office",
      description: "При установке Office 365 выдаёт ошибку 0x80070005. Попробовал от имени администратора — не помогло.",
      status: "new",
      clientId: client2.id,
      executorId: exec3.id,
      categoryId: catSoft.id,
    },
    {
      title: "Вирус на компьютере",
      description: "Антивирус нашёл трояна, не может удалить. Нужна помощь в очистке системы.",
      status: "done",
      clientId: client2.id,
      executorId: exec3.id,
      categoryId: catSoft.id,
    },
    {
      title: "Нет доступа в интернет",
      description: "С утра пропал интернет на всём этаже. Wi-Fi и кабельное соединение не работают.",
      status: "new",
      clientId: client3.id,
      executorId: exec1.id,
      categoryId: catNet.id,
    },
    {
      title: "Медленный интернет",
      description: "Скорость соединения упала до 1 Мбит/с. Обычно было 100 Мбит/с.",
      status: "done",
      clientId: client1.id,
      executorId: exec1.id,
      categoryId: catNet.id,
    },
    {
      title: "Сломалось офисное кресло",
      description: "Кресло в кабинете 205 — сломан механизм регулировки высоты. Нужна замена.",
      status: "new",
      clientId: client3.id,
      executorId: exec2.id,
      categoryId: catHoz.id,
    },
    {
      title: "Перегорела лампочка",
      description: "В переговорной комнате на 2-м этаже не работает освещение над столом.",
      status: "done",
      clientId: client2.id,
      executorId: exec2.id,
      categoryId: catHoz.id,
    },
    {
      title: "Нужен пропуск для нового сотрудника",
      description: "Вышел новый сотрудник Климов Роман, нужно оформить пропуск и доступ на этаж.",
      status: "new",
      clientId: client1.id,
      executorId: null,
      categoryId: catOther.id,
    },
    {
      title: "Заказ визиток",
      description: "Нужно заказать визитки для отдела продаж. Макет прикреплён в корпоративном Confluence.",
      status: "done",
      clientId: client3.id,
      executorId: null,
      categoryId: catOther.id,
    },
  ]);

  console.log("✓ База заполнена:");
  console.log("  Пользователи: 7 (1 admin, 3 executor, 3 client)");
  console.log("  Категории: 5");
  console.log("  Заявки: 10");
  console.log("\nДанные для входа:");
  console.log("  admin   / admin123");
  console.log("  executor / exec123");
  console.log("  client  / client123");
}

main().catch((err) => {
  console.error("Seed ошибка:", err);
  process.exit(1);
});
