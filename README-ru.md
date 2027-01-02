<div align="center">

# dsh-issues

**Единый мост к трекерам задач (Jira, Linear, ZenTao, Plane) для DSH: нормализация статусов, связывание MR/PR и 3-уровневая защита только для чтения**

> Создано для Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-issue-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · **Русский**

</div>

## Основные возможности

- **Каноническая нормализация статусов**: Объединяет Jira, Linear, ZenTao и Plane в единую машину состояний.
- **3-уровневый режим «только чтение» по умолчанию**: Запускается с `readOnly: true`, открывая только `issue_search` и `issue_get`; в режиме записи любые изменения требуют Fail-Closed `ctx.approval`.
- **Двусторонняя связь с MR/PR**: Связывает задачи с `dsh-forge-git` и `dsh-github-bot` через `issue_link_pr`.
- **Аутентификация без открытого текста и лимит сводок**: Токены подставляются на стороне хоста через `dsh-keyseam` (`perrylinkSecret`) с защитой SSRF, а объём сводок ограничен `maxSummaryBytes` (`8192` байт).

## Быстрый старт

Установите плагин в ваш профиль DSH:

```bash
dsh plugin --profile <name> add dsh-issues
```

Сразу начинайте работу в режиме только для чтения с `issue_search` и `issue_get`.

## Встроенные инструменты

| Инструмент | По умолчанию (`readOnly: true`) | Назначение |
| --- | --- | --- |
| `issue_search` | Доступен (только чтение) | Поиск задач в Jira, Linear, ZenTao и Plane с нормализованными статусами. |
| `issue_get` | Доступен (только чтение) | Получение деталей задачи, статуса и связанного контекста. |
| `issue_create` | Скрыт (режим записи + одобрение) | Создание новой задачи после Fail-Closed `ctx.approval`. |
| `issue_update_status` | Скрыт (режим записи + одобрение) | Обновление статуса задачи по каноническим состояниям после `ctx.approval`. |
| `issue_add_comment` | Скрыт (режим записи + одобрение) | Добавление комментария к задаче после `ctx.approval`. |
| `issue_link_pr` | Скрыт (режим записи + одобрение) | Двусторонняя привязка MR/PR с `dsh-forge-git` / `dsh-github-bot`. |

## Конфигурация

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Включает или отключает плагин `dsh-issues`. |
| `readOnly` | `boolean` | `true` | 3-уровневый режим только для чтения; при `true` доступны только `issue_search` и `issue_get`. |
| `maxSummaryBytes` | `number` | `8192` | Максимальный размер сводки в байтах, возвращаемой модели (G8). |

Подробности см. в [docs/configuration.md](docs/configuration.md).

## Экосистема и границы безопасности

- **Изоляция учётных данных и защита SSRF**: Токены разрешаются на стороне хоста через `dsh-keyseam` (`perrylinkSecret`) с проверкой SSRF на исходящих запросах.
- **Запись Fail-Closed**: При недоступном или отклонённом одобрении любая внешняя мутация немедленно прерывается.

## Разработка и лицензия

```bash
pnpm run check
```

Запускает проверку типов, сборку, модульные тесты, шлюзы `G1–G8` и синхронизацию README на 11 языках. См. [docs/MARKET-en.md](docs/MARKET-en.md) и [LICENSE](LICENSE).
