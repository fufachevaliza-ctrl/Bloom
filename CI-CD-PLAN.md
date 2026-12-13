# Bloom 3.0 — план CI/CD для ИДЗ2

Документ описывает будущую конфигурацию. Workflow и Playwright на этом этапе не создаются, реальные секреты не записываются в репозиторий.

## 1. Pull request: quality gate

Событие: `pull_request` в `main`.

1. Checkout точного commit SHA.
2. Установка поддерживаемой LTS-версии Node через `actions/setup-node` с npm cache.
3. `npm ci`.
4. `npm test`.
5. `npm run lint`.
6. `npm run build`.
7. Загрузка `dist/` как build artifact для диагностики; деплой из PR не выполняется.

## 2. Push в main: проверка и production deploy

Событие: `push` в `main`.

- Job `quality` повторяет тесты, lint и build.
- Job `deploy` имеет `needs: quality`, использует GitHub Environment `production` и запускается только после успеха quality.
- Деплой выполняется в уже существующий Netlify-сайт командой Netlify CLI с `--prod`, каталогом `dist` и явно переданным Site ID. Создание нового сайта запрещено.
- Для production используется `concurrency`, чтобы два параллельных push не публиковались в обратном порядке.
- Сообщение deploy должно содержать `${{ github.sha }}`. JSON-ответ Netlify нужно сохранить как artifact или job summary вместе с deploy ID и URL.

## 3. Post-deploy Playwright smoke

Job `smoke` запускается только после успешного deploy и получает HTTPS deploy URL из его output.

Минимальные проверки:

1. Страница отвечает без HTTP-ошибки.
2. Заголовок Bloom и экран mock-входа видимы.
3. Ввод тестового локального имени открывает сад.
4. Создаётся цель с одной задачей.
5. Выполнение задачи даёт 100% и стадию цветения.
6. После reload профиль и цель восстанавливаются из localStorage.
7. `manifest.webmanifest` и `sw.js` отвечают по HTTPS.

Тест должен использовать уникальное имя профиля на каждый запуск и очищать только собственный browser context Playwright, не пользовательские данные production-браузеров.

## 4. Секреты и идентификаторы

Потребуются GitHub Actions Secrets:

- `NETLIFY_AUTH_TOKEN` — персональный токен с минимально необходимым доступом к deploy;
- `NETLIFY_SITE_ID` — Project ID существующего сайта `poetic-rolypoly-877903.netlify.app`.

Site ID берётся в Netlify Project configuration → General → Project details. Значения нельзя добавлять в YAML, `.env`, логи или документацию. Локальная `.netlify/state.json` также не коммитится.

## 5. Связь выпуска с коммитом

- Workflow checkout должен работать с `${{ github.sha }}` без повторного получения другой ветки.
- Deploy message и job summary содержат полный SHA.
- На следующем этапе можно добавить в статическую сборку `version.json` с публичным commit SHA и проверить его Playwright после deploy. Это не секрет и позволяет доказать, что URL обслуживает нужный commit.
- Smoke запускается по URL, возвращённому именно текущим deploy job, а стабильный production URL проверяется дополнительным запросом после успешного promotion.

## 6. Текущий блокер smoke

Внешний запрос к `https://poetic-rolypoly-877903.netlify.app` сейчас получает HTTP 401. До запуска публичного smoke необходимо проверить настройки Netlify Access/Password Protection. Изменять их следует отдельно, не создавая новый сайт и не раскрывая пароль в репозитории.
