# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e3]:
    - heading "Демо доступ" [level=1] [ref=e4]
    - paragraph [ref=e5]: "Используйте предзаполненные аккаунты после запуска `bun run seed`."
    - list [ref=e6]:
      - listitem [ref=e7]: "Клиент: client / client123"
      - listitem [ref=e8]: "Исполнитель: executor / exec123"
      - listitem [ref=e9]: "Админ: admin / admin123"
    - link "Перейти к входу" [ref=e10] [cursor=pointer]:
      - /url: /login
  - button "Open Next.js Dev Tools" [ref=e16] [cursor=pointer]:
    - img [ref=e17]
  - alert [ref=e20]
```