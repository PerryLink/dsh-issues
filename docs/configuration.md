# dsh-issues 配置与工具参考

本文件收录 `dsh-issues`（Cordis Row ID：`perrylink-issue-bridge`）的完整配置项、安全边界与 6 个工具说明。

## 插件配置（`cordis.patch.yml`）

```yaml
- insert:
    - id: perrylink-issue-bridge
      name: 'dsh-issues'
      config:
        enabled: true
        readOnly: true
        maxSummaryBytes: 8192
```

| 键名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `enabled` | `boolean` | `true` | 是否启用本插件。 |
| `readOnly` | `boolean` | `true` | 三层只读默认保护。为 `true` 时仅暴露 2 个只读工具（`issue_search`、`issue_get`）；设为 `false` 后，全部写工具仍须经 Fail-Closed `ctx.approval` 审批。 |
| `maxSummaryBytes` | `number` | `8192` | 单次工具返回摘要的最大字节数上限（G8）。 |

## 工具清单（6 个，只读默认暴露 2 个）

| 工具名 | 默认可见性（`readOnly: true`） | 说明 |
| :--- | :--- | :--- |
| `issue_search` | 暴露（只读） | 跨 Jira、Linear、禅道（ZenTao）与 Plane 检索工单，并归一化为统一状态机。 |
| `issue_get` | 暴露（只读） | 读取单个工单详情、状态与关联上下文。 |
| `issue_create` | 隐藏（写模式 + 审批） | 在目标工单系统创建新工单（经 `ctx.approval`）。 |
| `issue_update_status` | 隐藏（写模式 + 审批） | 按统一状态语义更新工单状态（经 `ctx.approval`）。 |
| `issue_add_comment` | 隐藏（写模式 + 审批） | 向工单追加评论（经 `ctx.approval`）。 |
| `issue_link_pr` | 隐藏（写模式 + 审批） | 与 `dsh-forge-git` / `dsh-github-bot` 双向关联 MR/PR（经 `ctx.approval`）。 |
