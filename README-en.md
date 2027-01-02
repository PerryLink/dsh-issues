<div align="center">

# dsh-issues

**Unified engineering issue-tracker bridge (Jira, Linear, ZenTao, Plane) for DSH: status normalization, MR/PR linking, and 3-layer read-only protection**

> Built for Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-issue-bridge`

[简体中文](README.md) · **English** · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Highlights

- **Canonical Status Normalization**: Bridges Jira, Linear, ZenTao, and Plane into a unified status state machine.
- **3-Layer Read-Only Default**: Defaults to `readOnly: true`, exposing only `issue_search` and `issue_get`; in write mode, all mutations still require Fail-Closed `ctx.approval`.
- **Bidirectional MR/PR Linking**: Connects issues with `dsh-forge-git` and `dsh-github-bot` via `issue_link_pr`.
- **Zero-Plaintext Auth & Bounded Summaries**: Injects tokens via `dsh-keyseam` (`perrylinkSecret`) with SSRF guards and caps summaries at `maxSummaryBytes` (`8192` bytes).

## Quick Start

Install the plugin into your DSH profile:

```bash
dsh plugin --profile <name> add dsh-issues
```

Start immediately in read-only mode with `issue_search` and `issue_get`.

## Built-in Tools

| Tool | Default (`readOnly: true`) | Purpose |
| --- | --- | --- |
| `issue_search` | Exposed (read-only) | Search issues across Jira, Linear, ZenTao, and Plane with normalized statuses. |
| `issue_get` | Exposed (read-only) | Retrieve issue details, status, and linked context. |
| `issue_create` | Hidden (write mode + approval) | Create a new issue after Fail-Closed `ctx.approval`. |
| `issue_update_status` | Hidden (write mode + approval) | Update issue status using canonical states after `ctx.approval`. |
| `issue_add_comment` | Hidden (write mode + approval) | Append a comment to an issue after `ctx.approval`. |
| `issue_link_pr` | Hidden (write mode + approval) | Link an MR/PR bidirectionally with `dsh-forge-git` / `dsh-github-bot`. |

## Configuration

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Enable or disable the `dsh-issues` plugin. |
| `readOnly` | `boolean` | `true` | 3-layer read-only default; exposes only `issue_search` and `issue_get` when `true`. |
| `maxSummaryBytes` | `number` | `8192` | Maximum byte budget for tool summaries returned to the model (G8). |

See [docs/configuration.md](docs/configuration.md) for full details.

## Ecosystem & Security Boundary

- **Credential Isolation & SSRF Guard**: Tokens resolve host-side via `dsh-keyseam` (`perrylinkSecret`) with SSRF protection on network egress.
- **Fail-Closed Writes**: Any unavailable or rejected approval immediately aborts external tracker mutations.

## Development & License

```bash
pnpm run check
```

Runs typecheck, build, unit tests, `G1–G8` gates, and 11-language README sync checks. See [docs/MARKET-en.md](docs/MARKET-en.md) and [LICENSE](LICENSE).
