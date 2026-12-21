# dsh-issues（多研发工单系统统一桥）

> **npm 包名**：`dsh-issues` · **Cordis Row ID**：`perrylink-issue-bridge` · **Wave 3 (P2)**

## 能力边界与安全模型
- 统一抽象 Jira、Linear、禅道（ZenTao）与 Plane，消除跨平台状态机差异，支持与 `dsh-gitforge` / `dsh-github-bot` 双向关联 MR/PR。
- 默认 `readOnly: true` 仅暴露只读工具；开启写模式后强制触发 Fail-Closed `ctx.approval`（G5）。

## 工具清单（6 个，只读默认暴露 2 个）
`issue_search` · `issue_get` · `issue_create` · `issue_update_status` · `issue_add_comment` · `issue_link_pr`
