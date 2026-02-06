# FlexStore Backend

Node.js + Express + SQLite API для FlexStore Shop

## Встановлення

```bash
npm install
npm start
```

## Змінні середовища

Скопіюйте `.env.example` в `.env`:

```
PORT=5000
NODE_ENV=production
```

## API Endpoints

- `GET /api/products` - Список усіх товарів
- `GET /api/products/:id` - Конкретний товар
- `POST /api/orders` - Створити замовлення
- `GET /api/health` - Перевірка статусу

## Розгортання на Railway

1. Підключіть GitHub репозиторій до Railway
2. Railway автоматично встановить залежності
3. Запустить `npm start`
