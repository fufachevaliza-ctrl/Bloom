# Bloom 3.0 — CI/CD для ИДЗ2

Фактическая конфигурация находится в `.github/workflows/ci-cd.yml`. Реальные секреты не записываются в репозиторий.

## 1. Pull request: quality gate

Событие: `pull_request` в `main`.

1. Checkout точного commit SHA через `actions/checkout@v7`.
2. Установка Node.js 24 через `actions/setup-node@v7` с npm cache.
3. `npm ci`.
4. `npm test`.
5. `npm run lint`.
6. `npm run build`.
7. Загрузка `dist/` через `actions/upload-artifact@v7`; деплой из PR не выполняется.

## 2. Push в main: проверка и production deploy

Событие: `push` в `main`.

- Job `quality` повторяет тесты, lint и build.
- Job `deploy` имеет `needs: quality` и запускается только после успеха quality.
- Деплой скачивает именно artifact текущего `${{ github.sha }}` и выполняется в уже существующий Netlify-сайт закреплённым Netlify CLI 27.29.0 с `--prod --no-build`. Создание нового сайта запрещено.
- Для production используется `concurrency`, чтобы два параллельных push не публиковались в обратном порядке.
- Сообщение deploy содержит `${{ github.sha }}`. URL и deploy ID из JSON-ответа записываются в job summary без токена и Site ID.
- Если `NETLIFY_AUTH_TOKEN` или `NETLIFY_SITE_ID` отсутствует, job явно завершается ошибкой до публикации.

## 3. Post-deploy Playwright smoke

Job `smoke` запускается только после успешного deploy и получает HTTPS production URL из его output. Конфигурация находится в `playwright.config.js`, сценарий — в `tests/e2e/published-smoke.spec.js`.

Минимальные проверки:

1. Страница отвечает без HTTP-ошибки.
2. Экран mock-входа видим.
3. Ввод тестового локального имени открывает сад.
4. Создаётся цель с одной задачей.
5. Выполнение задачи даёт 100% и стадию цветения.
6. После reload профиль и цель восстанавливаются из localStorage.
7. Второй mock-профиль не видит цель первого.
8. `manifest.webmanifest` и `sw.js` отвечают по HTTPS.

Тест должен использовать уникальное имя профиля на каждый запуск и очищать только собственный browser context Playwright, не пользовательские данные production-браузеров.

## 4. Секреты и идентификаторы

Потребуются GitHub Actions Secrets:

- `NETLIFY_AUTH_TOKEN` — персональный токен с минимально необходимым доступом к deploy;
- `NETLIFY_SITE_ID` — Project ID существующего сайта `poetic-rolypoly-877903.netlify.app`.

Site ID берётся в Netlify Project configuration → General → Project details → Project information. Токен создаётся в User settings → Applications → Personal access tokens. Оба значения добавляются в GitHub Settings → Secrets and variables → Actions. Значения нельзя добавлять в YAML, `.env`, логи или документацию. Локальная `.netlify/state.json` также не коммитится.

## 5. Связь выпуска с коммитом

- Workflow checkout должен работать с `${{ github.sha }}` без повторного получения другой ветки.
- Deploy message и job summary содержат полный SHA.
- Workflow проверяет, что Netlify CLI вернул именно origin `https://poetic-rolypoly-877903.netlify.app`; несовпадение блокирует smoke.
- Smoke запускается по URL, возвращённому именно текущим deploy job.

## 6. Текущий блокер smoke

Внешний запрос к `https://poetic-rolypoly-877903.netlify.app` получает HTTP 401 и HTML-перенаправление на Netlify Edge Access как с curl, так и с Safari User-Agent. `manifest.webmanifest` и `sw.js` также возвращают 401. До успешного публичного smoke владелец должен открыть Project configuration → General → Visitor access → Project visibility и выбрать Public для production deploy; в старом интерфейсе — убрать Team login protection со всех deploy. Тест не обходит защиту и не хранит пароль.
