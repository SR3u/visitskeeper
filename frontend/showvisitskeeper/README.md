# Show Visits Keeper — Frontend

Веб-интерфейс для трекера посещений театров и концертов.

Стек: React 19, Material UI 7, Vite 8, Vitest 5.

## Требования

- Node.js 22.12+ (рекомендуется 24.x)
- npm

## Установка и запуск

```bash
npm install
npm start
```

Dev-сервер запускается на [http://localhost:3000](http://localhost:3000) и слушает `0.0.0.0` (удобно для запуска в контейнере).

## Переменные окружения

Адрес бэкенда задаётся переменной `VITE_BACKEND_BASE_URL`. Vite передаёт в клиентский код только переменные с префиксом `VITE_`.

Файлы `.env` и `.env.production` не хранятся в репозитории. Для локального запуска скопируйте пример:

```bash
cp .env.example .env
```

```dotenv
VITE_BACKEND_BASE_URL=http://localhost:8080
```

При production-сборке Dockerfile подставляет плейсхолдер `MY_APP_BACKEND_BASE_URL` (его можно переопределить через `--build-arg VITE_BACKEND_BASE_URL=...`). При запуске контейнера `env.sh` заменяет `MY_APP_*` на значения из окружения, поэтому адрес бэкенда можно менять без пересборки образа:

```bash
docker run -e MY_APP_BACKEND_BASE_URL=https://api.example.com <image>
```

## Скрипты

| Команда | Описание |
| --- | --- |
| `npm start` / `npm run dev` | Dev-сервер с Hot Module Replacement на порту 3000 |
| `npm run build` | Production-сборка в каталог `build/` |
| `npm run preview` | Локальный просмотр production-сборки на порту 3000 |
| `npm test` | Запуск тестов Vitest (jsdom), один прогон |

## Сборка Docker-образа

```bash
docker build -t sr3u/visitkeeper-front:latest .
```

Или через `./docker-build.sh` — скрипт собирает и пушит образ с timestamp-тегом.

Production-образ основан на nginx: содержимое `build/` копируется в `/usr/share/nginx/html`.

## Структура

```
index.html          # точка входа Vite
public/             # статические файлы (иконки, manifest, robots.txt)
src/                # исходный код приложения
  index.jsx         # монтирование React
  App.jsx           # корневой компонент
  components...     # экраны и вспомогательные модули
vite.config.js      # конфигурация Vite и Vitest
```
