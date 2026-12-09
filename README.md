# Документация Kvantora.ai (Квантора)

Квантора объединяет нейросети, Нейростудию и автоматизацию бизнес-процессов в Kvantora Flow. Этот справочник помогает выбрать модель, подключить API, настроить MCP-клиент или собрать сценарий. Запросы к моделям оплачиваются в рублях. Актуальные операции и цены указаны в [каталоге моделей](https://kvantora.ai/models).

[Сайт](https://kvantora.ai/) · [Кабинет](https://app.kvantora.ai/) · [Документация на сайте](https://docs.kvantora.ai/) · [Поддержка](https://kvantora.ai/contacts)

## С чего начать

| Задача | Материал |
| --- | --- |
| Подключить API нейросетей | [Ключ, модель, оценка и первый запрос](https://docs.kvantora.ai/quickstart) |
| Проверить параметры конкретного запроса | [Справочник API по операциям](./api-reference/introduction.mdx) · [OpenAPI](./openapi.yaml) |
| Выбрать языковую модель, генерацию изображений, видео или аудио | [Каталог и публичные ID моделей](https://docs.kvantora.ai/models) |
| Подключить ИИ-агента к моделям или сценариям | [MCP и права ключей](https://docs.kvantora.ai/mcp) |
| Автоматизировать заявки, задачи и обмен данными между сервисами | [Руководства Kvantora Flow](./flow/index.mdx) · [Каталог интеграций](https://kvantora.ai/integrations) |

## API и примеры

Для OpenAI-совместимого клиента задайте базовый URL `https://api.kvantora.ai/v1`. Передавайте ключ через `Authorization: Bearer …`. Публичный ID берите из каталога или из поля `id` ответа `GET /v1/models`.

- [Chat Completions](./api-reference/chat/completions.mdx) — чат, потоковый ответ и вызов функций.
- [Responses](./api-reference/responses/create.mdx) — текстовый запрос через `POST /v1/responses`.
- [Embeddings](./api-reference/embeddings/create.mdx) — векторы для поиска и работы с документами.
- [Примеры на JavaScript и Python](./examples/README.md) — каталог, подготовка запроса, оценка стоимости и отправка.

Для оценки текстового запроса используйте `POST /v1/chat/quote`. Оценка показывает предварительную сумму. Вызов модели выполняется отдельной командой. [Стоимость и баланс](https://docs.kvantora.ai/billing)

## Для ИИ-агентов

Откройте [llms.txt](./llms.txt) и выберите страницу по задаче или HTTP-методу. В каждой странице операции есть заголовок, описание, метод и путь, параметры, примеры и коды ответа. Схемы для кода, валидатора или генератора клиента находятся в [openapi.yaml](./openapi.yaml). [AGENTS.md](./AGENTS.md) описывает, как подобрать источник и проверить пример.

[Интеграция Kvantora API](https://github.com/Kvantora-ai/kvantora-api) · [Примеры Kvantora Flow](https://github.com/Kvantora-ai/kvantora-flow) · [support@kvantora.ai](mailto:support@kvantora.ai)
