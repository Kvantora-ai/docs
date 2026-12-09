# Примеры Kvantora API

- [quickstart.mjs](./quickstart.mjs) — пример для Node.js.
- [quickstart.py](./quickstart.py) — пример для Python.

Задайте `KVANTORA_BASE_URL=https://api.kvantora.ai`, `KVANTORA_API_KEY` и публичный ID модели `KVANTORA_MODEL_ID`. Храните ключ в серверном окружении. Для чтения каталога понадобятся права чтения, для текста — права текстовой операции.

Команды `catalog`, `prepare` и `quote` помогают проверить доступные модели, сохранить запрос и оценить стоимость. Команда `send` вызывает модель и может привести к списанию. При повторе исходного запроса используйте тот же подготовленный файл. [Официальный быстрый старт](https://docs.kvantora.ai/quickstart)
