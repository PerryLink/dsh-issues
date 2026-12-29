# dsh-issues

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Unified Jira / Linear / ZenTao / Plane issue bridge
<!-- automd:compat -->

## Overview

`dsh-issues` is a unified engineering issue-tracker bridge for DeepSeek Harness. It normalizes Jira, Linear, ZenTao, and Plane into a canonical status model, supports bidirectional MR/PR linking with `dsh-forge-git` and `dsh-github-bot`, injects tokens through `dsh-keyseam`, and enforces 3-layer read-only defaults with Fail-Closed `ctx.approval` on writes.

## Quick Start

1. Install the plugin:

```bash
dsh plugin --profile <profile> add dsh-issues
```

2. Mount `cordis.patch.yml` in your profile (defaults to `readOnly: true`):

```yaml
- insert:
    - id: perrylink-issue-bridge
      name: 'dsh-issues'
      config:
        enabled: true
        readOnly: true
        maxSummaryBytes: 8192
```

3. Install and configure `dsh-keyseam` first to inject your Jira / Linear / ZenTao / Plane API token. Start with a read-only first prompt in chat (for example: *"Use `issue_search` to list my 5 most recently updated issues"*); set `readOnly: false` only when you need approval-gated issue creation, status updates, comments, or PR links.

## Core Capabilities

- **Canonical cross-tracker status model**: Abstracts field and workflow differences across Jira, Linear, ZenTao, and Plane behind one consistent tool interface.
- **Bidirectional MR/PR linking**: Uses `issue_link_pr` to connect issues with pull/merge requests managed by `dsh-forge-git` or `dsh-github-bot`.
- **Three-layer read-only protection**: Defaults to `readOnly: true`, exposing only `issue_search` and `issue_get` while blocking write tools at `tools/pre-execute`; write mode still requires Fail-Closed `ctx.approval`.
- **Credential isolation & SSRF guard**: Authenticates through `dsh-keyseam` (`perrylinkSecret`) over SSRF-guarded HTTP requests.

## How It Works

1. Read calls (`issue_search`, `issue_get`) query the target tracker via SSRF-guarded HTTP with host-side `dsh-keyseam` credentials and normalize responses within `maxSummaryBytes`.
2. When `readOnly` is explicitly set to `false`, write tools (`issue_create`, `issue_update_status`, `issue_add_comment`, `issue_link_pr`) become visible and require Fail-Closed `ctx.approval` before mutating remote issues.

## Commands, Tools & UI

This plugin defines 6 tools (2 exposed by default under `readOnly: true`) and provides no standalone web UI or CLI subcommands:

| Tool | Default Visibility | Purpose |
| :--- | :--- | :--- |
| `issue_search` | Exposed (read-only) | Search issues across trackers with canonical status normalization |
| `issue_get` | Exposed (read-only) | Fetch details and context for a single issue |
| `issue_create` | Hidden (write + approval) | Create a new issue in the target tracker |
| `issue_update_status` | Hidden (write + approval) | Transition an issue using canonical status semantics |
| `issue_add_comment` | Hidden (write + approval) | Append a comment to an issue |
| `issue_link_pr` | Hidden (write + approval) | Link an issue bidirectionally with a `dsh-forge-git` / `dsh-github-bot` MR/PR |

## Configuration

Key options: `enabled`, `readOnly` (default `true`), and `maxSummaryBytes` (default `8192`).

See [Configuration & Tool Reference](docs/configuration.md) for full details.

## Security Boundaries, Permissions & Known Limitations

- **Declared permissions**: `network:issue-ssrf-guarded`, `credentials:secret-seam`, `approval:issue-write`.
- **Read-only by default**: Write tools remain hidden until `readOnly: false` is configured, and every mutation requires Fail-Closed `ctx.approval`.
- **Zero plaintext secrets**: API tokens are injected by `dsh-keyseam` and never echoed in tool outputs.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Package manager**: `pnpm@11.28.5`

## Extensions & Advanced Usage

- **Code-to-issue workflow**: Pair with `dsh-forge-git` or `dsh-github-bot` to link merged PRs and update issue states under human approval.
- **Multi-tracker credentials**: Store separate tracker tokens in `dsh-keyseam` slots without putting secrets into profile YAML.

## FAQ

**Why are `issue_create` and `issue_update_status` hidden by default?**
Under the 3-layer read-only default (G5), only read tools are registered while `readOnly: true` so agents cannot accidentally create or close tickets.

**Do I need separate plugins for Jira and ZenTao?**
No—one `dsh-issues` installation bridges Jira, Linear, ZenTao, and Plane through the same canonical schema.

## Ecosystem & Interoperability

`dsh-issues` is part of the [PerryLink](https://github.com/PerryLink) DeepSeek Harness plugin family and integrates with `dsh-keyseam`, `dsh-forge-git`, and `dsh-github-bot`.

## Development & License

Run the full local verification suite (typecheck, tests, and G1–G8 static gate):

```bash
pnpm run check
```

Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
