# 多研发工单系统统一桥（dsh-issues）

`dsh-issues` 是面向 Digital Staff Hub（DSH）的**统一研发工单桥接插件**（Cordis ID `perrylink-issue-bridge`），覆盖 Jira、Linear、禅道（ZenTao）与 Plane。它把多套工单系统的状态机归一化，支持 MR/PR 双向关联，并通过三层只读防绕过与零明文凭据注入保护研发工作流。

## 核心能力

- **多平台状态归一化**：统一检索并读取 Jira、Linear、禅道与 Plane 工单，消除跨系统状态口径差异。
- **三层只读默认保护**：默认 `readOnly: true` 仅暴露 `issue_search` 与 `issue_get` 两个只读工具；开启写模式后，新建工单、改状态、发评论与关联 PR 全部强制走 Fail-Closed `ctx.approval`。
- **MR/PR 双向关联**：通过 `issue_link_pr` 与 `dsh-forge-git` / `dsh-github-bot` 联动，打通需求单与代码变更追踪。
- **零明文凭据与摘要限流**：通过 `dsh-keyseam`（`perrylinkSecret`）宿主侧注入 API Token 并内置 SSRF 守卫，返回摘要受 `maxSummaryBytes`（默认 `8192` 字节）硬上限约束。

## 适用场景

- 同时使用 Jira/Linear/禅道/Plane 的研发与项目团队，在 DSH 内统一检索工单状态并跟踪 MR/PR。
- 希望由 Agent 协助整理缺陷与状态流转、但严控外部写操作审批边界的工程团队。

## 快速安装

```bash
dsh plugin --profile <name> add dsh-issues
```

安装后即可在默认只读模式下调用 `issue_search` 与 `issue_get`；如需启用写入工具，请显式配置 `readOnly: false`。
