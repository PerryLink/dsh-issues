# dsh-issues 截图分镜与采集计划（Screenshot Storyboard）

> 状态：待真实采集（未生成 1440×900 实拍图前，严禁在 11 语 README 中嵌入占位 `<img>`）。
> 采集落盘目录：`C:\dshcap\dsh-issues\`（脱敏复核后再拷贝至 `docs/assets/` 并统一回填 11 语 README）。

## 统一视觉规范

- 画布尺寸：`1440×900` PNG，与 DSH 0.4.x 官方控制台主题一致。
- 脱敏要求：严禁出现真实 Jira/Linear/禅道域名、项目代号或 API Token；统一使用合成工单（如 `DEMO-101`）。

## 分镜清单

| 编号 | 目标文件名 | 场景与画面焦点 | 预期传达卖点 |
| --- | --- | --- | --- |
| Shot 1 | `issues-unified-search.png` | `issue_search` 返回的跨 Jira/Linear/禅道归一化状态列表卡片 | 展示多工单系统统一状态机 |
| Shot 2 | `issues-write-approval.png` | `issue_update_status` / `issue_link_pr` 触发的 Fail-Closed `ctx.approval` 确认卡 | 展示三层只读防绕过与受控写入 |
