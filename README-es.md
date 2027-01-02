<div align="center">

# dsh-issues

**Puente unificado de seguimiento de incidencias (Jira, Linear, ZenTao, Plane) para DSH: normalización de estados, enlace de MR/PR y protección de solo lectura en 3 capas**

> Diseñado para Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-issue-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · **Español** · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Aspectos destacados

- **Normalización canónica de estados**: Unifica Jira, Linear, ZenTao y Plane en una máquina de estados común.
- **Modo de solo lectura en 3 capas por defecto**: Inicia con `readOnly: true` exponiendo solo `issue_search` e `issue_get`; en modo de escritura, toda mutación exige `ctx.approval` en modo Fail-Closed.
- **Enlace bidireccional de MR/PR**: Vincula incidencias con `dsh-forge-git` y `dsh-github-bot` mediante `issue_link_pr`.
- **Autenticación sin texto plano y resúmenes acotados**: Inyecta tokens en el host vía `dsh-keyseam` (`perrylinkSecret`) con protección SSRF y limita los resúmenes a `maxSummaryBytes` (`8192` bytes).

## Inicio rápido

Instala el complemento en tu perfil de DSH:

```bash
dsh plugin --profile <name> add dsh-issues
```

Comienza de inmediato en modo de solo lectura con `issue_search` e `issue_get`.

## Herramientas integradas

| Herramienta | Por defecto (`readOnly: true`) | Propósito |
| --- | --- | --- |
| `issue_search` | Expuesta (solo lectura) | Buscar incidencias en Jira, Linear, ZenTao y Plane con estados normalizados. |
| `issue_get` | Expuesta (solo lectura) | Obtener detalles de la incidencia, estado y contexto vinculado. |
| `issue_create` | Oculta (modo escritura + aprobación) | Crear una nueva incidencia tras `ctx.approval` Fail-Closed. |
| `issue_update_status` | Oculta (modo escritura + aprobación) | Actualizar el estado de una incidencia usando estados canónicos tras `ctx.approval`. |
| `issue_add_comment` | Oculta (modo escritura + aprobación) | Añadir un comentario a una incidencia tras `ctx.approval`. |
| `issue_link_pr` | Oculta (modo escritura + aprobación) | Vincular un MR/PR bidireccionalmente con `dsh-forge-git` / `dsh-github-bot`. |

## Configuración

| Clave | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Habilita o deshabilita el complemento `dsh-issues`. |
| `readOnly` | `boolean` | `true` | Protección de solo lectura en 3 capas; expone solo `issue_search` e `issue_get` cuando es `true`. |
| `maxSummaryBytes` | `number` | `8192` | Presupuesto máximo en bytes para resúmenes devueltos al modelo (G8). |

Consulta [docs/configuration.md](docs/configuration.md) para más detalles.

## Ecosistema y límites de seguridad

- **Aislamiento de credenciales y protección SSRF**: Los tokens se resuelven en el host vía `dsh-keyseam` (`perrylinkSecret`) con guardia SSRF en salidas de red.
- **Escrituras Fail-Closed**: Cualquier aprobación rechazada o no disponible cancela de inmediato la mutación en el gestor externo.

## Desarrollo y licencia

```bash
pnpm run check
```

Ejecuta typecheck, compilación, pruebas unitarias, compuertas `G1–G8` y verificación sincronizada de README en 11 idiomas. Consulta [docs/MARKET-en.md](docs/MARKET-en.md) y [LICENSE](LICENSE).
