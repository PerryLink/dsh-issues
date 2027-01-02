# Issue Bridge (dsh-issues)

`dsh-issues` is a **unified engineering issue-tracker bridge** for Digital Staff Hub (DSH) spanning Jira, Linear, ZenTao, and Plane (Cordis ID `perrylink-issue-bridge`). It normalizes statuses across platforms, links MR/PRs bidirectionally, and enforces 3-layer read-only write protection with zero-plaintext credentials.

## Key Capabilities

- **Canonical Status Normalization**: Queries Jira, Linear, ZenTao, and Plane through a unified status model.
- **3-Layer Read-Only Default**: Defaults to `readOnly: true`, exposing only `issue_search` and `issue_get`. In write mode, `issue_create`, `issue_update_status`, `issue_add_comment`, and `issue_link_pr` all require Fail-Closed `ctx.approval`.
- **Bidirectional MR/PR Linking**: Connects issues with `dsh-forge-git` and `dsh-github-bot` via `issue_link_pr`.
- **Zero-Plaintext Auth & Bounded Summaries**: Resolves tokens via `dsh-keyseam` (`perrylinkSecret`) with SSRF guards and caps summaries at `maxSummaryBytes` (`8192` bytes).

## Ideal For

- Engineering and PM teams tracking issues across Jira, Linear, ZenTao, and Plane in one DSH workspace.
- Workflows requiring strict human approval before mutating external issue trackers.

## Quick Install

```bash
dsh plugin --profile <name> add dsh-issues
```

Start immediately in read-only mode with `issue_search` and `issue_get`.
