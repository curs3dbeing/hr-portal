# HR-портал

Клиентское приложение для работы со списком сотрудников с двумя ролями: `hr` и `employee`.

Стек: Angular 22, TypeScript, Angular Material, SCSS. Бэкенд — json-server 0.17.4.

## Что реализовано

- **Регистрация** (`/register`) на Reactive Forms: username, password, repeatPassword, роль (переключатель employee / hr), employeeId. Все поля обязательны.
  - Асинхронный валидатор username: занятое имя нельзя использовать. Проверка уходит на сервер только при потере фокуса полем.
  - Кастомный валидатор: password и repeatPassword совпадают.
  - Кнопка заблокирована во время проверки имени и во время отправки.
  - repeatPassword на сервер не отправляется.
- **Интерцептор хеширования**: пароль заменяется на SHA-256 (hex) до отправки на сервер.
- **Бэкенд json-server** с тестовыми данными.

## Запуск

Нужен Node.js 22.22.3 или новее (также подходят 24.15+ и 26+).

```bash
npm install

# json-server: http://localhost:3000
npm run api

# приложение: http://localhost:4200
npm start

# или оба сервера одной командой
npm run dev
```

## Учётные записи

| Username | Password | Role |
| :--- | :--- | :--- |
| `hr` | `hr12345` | `hr` |
| `employee` | `emp12345` | `employee` |

## Как устроены данные

- `db.json` — эталонные данные. `db.local.json` — рабочая копия: её создаёт команда `npm run api`, и только её меняет json-server. Рабочая копия в `.gitignore`, каждый запуск сервера начинается с чистой базы.
- `json-server.json` — настройки json-server. `"foreignKeySuffix": "_fk"` обязателен: с суффиксом по умолчанию (`Id`) json-server при первом удалении сотрудника удалит всех пользователей.
- В `users` поле `password` хранит SHA-256 (hex).

## Структура

```
src/app/
  core/
    config/          адрес API
    crypto/          SHA-256
    interceptors/    интерцептор хеширования пароля
    models/          доменные модели и DTO запросов/ответов
    services/        работа с API
  shared/
    utils/           утилиты
    validators/      общие валидаторы
  features/
    auth/
      validators/    асинхронный валидатор уникального имени
      register/      страница регистрации
```
