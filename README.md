# dsh-issues

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（兼容 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Jira / Linear / 禅道 / Plane 多工单系统统一桥
<!-- /automd:compat -->

## 简介

`dsh-issues`是面向多研发工单系统的 DeepSeek Harness 统一桥接插件。插件将 Jira、Linear、禅道（ZenTao）与 Plane 抽象为统一状态机与工具接口，支持与 `dsh-forge-git`、`dsh-github-bot` 双向关联 MR/PR，通过 `dsh-keyseam` 注入认证凭据，并以默认三层只读保护与 Fail-Closed `ctx.approval` 保障工单写操作安全。

## 快速上手

1. 安装插件：

```bash
dsh plugin --profile <profile> add dsh-issues
```

2. 在 Profile 中挂载 `cordis.patch.yml`（默认 `readOnly: true`）：

```yaml
- insert:
    - id: perrylink-issue-bridge
      name: 'dsh-issues'
      config:
        enabled: true
        readOnly: true
        maxSummaryBytes: 8192
```

3. 先安装并配置 `dsh-keyseam` 以注入 Jira / Linear / 禅道 / Plane 的 API Token。在默认 `readOnly: true` 模式下发一条只读验活指令（例如：“用 `issue_search` 列出我名下最近更新的 5 条工单”）；需要创建、变更状态、评论或关联 PR 时再切换为 `readOnly: false` 并通过人工审批。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **跨平台状态机统一**：屏蔽 Jira、Linear、禅道与 Plane 的字段与状态流转差异，用一套工具完成多平台工单查询与协作。
- **MR/PR 双向关联**：内置 `issue_link_pr`，可与 `dsh-forge-git`、`dsh-github-bot` 协同关联代码变更与需求/缺陷单。
- **三层只读防绕过**：默认 `readOnly: true` 仅暴露 2 个只读工具（`issue_search`、`issue_get`），隐藏 4 个写工具并在 `tools/pre-execute` 拦截；开启写模式后全部写操作强制触发 Fail-Closed `ctx.approval`。
- **凭据隔离与 SSRF 护栏**：通过 `dsh-keyseam`（`perrylinkSecret`）在宿主侧注入 API Token，所有外联请求均经 SSRF 校验。

## 工作原理

1. 只读调用（`issue_search`、`issue_get`）经 SSRF 守卫与 `dsh-keyseam` 凭据注入访问目标工单平台，并将返回字段归一化为统一状态结构（受 `maxSummaryBytes` 限制）。
2. 当 `readOnly` 显式设为 `false` 时，写工具（`issue_create`、`issue_update_status`、`issue_add_comment`、`issue_link_pr`）暴露并强制经由 Fail-Closed `ctx.approval` 人工确认后执行。

## 命令、工具与界面

插件共定义 6 个工具（`readOnly: true` 时默认暴露 2 个），无独立 Web UI 或 CLI 子命令：

| 工具名 | 默认可见性 | 用途 |
| :--- | :--- | :--- |
| `issue_search` | 暴露（只读） | 跨平台检索工单并归一化状态 |
| `issue_get` | 暴露（只读） | 读取单个工单详情与上下文 |
| `issue_create` | 隐藏（写模式 + 审批） | 创建新工单 |
| `issue_update_status` | 隐藏（写模式 + 审批） | 按统一语义更新工单状态 |
| `issue_add_comment` | 隐藏（写模式 + 审批） | 向工单追加评论 |
| `issue_link_pr` | 隐藏（写模式 + 审批） | 与 `dsh-forge-git` / `dsh-github-bot` 双向关联 MR/PR |

## 配置

常用配置项：`enabled`、`readOnly`（默认 `true`）、`maxSummaryBytes`（默认 `8192`）。

完整配置与工具参考见 [配置与工具参考](docs/configuration.md)。

## 安全边界、权限与已知限制

- **声明权限**：`network:issue-ssrf-guarded`、`credentials:secret-seam`、`approval:issue-write`。
- **默认只读与审批门禁**：默认仅暴露 2 个只读工具；任何创建、改状态、评论或关联 PR 均需先开启 `readOnly: false` 并经 Fail-Closed `ctx.approval`。
- **零明文凭据**：平台 API Token 由 `dsh-keyseam` 注入，不写入工具返回值或日志。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（兼容 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`

## 扩展与进阶

- **研发闭环联动**：配合 `dsh-forge-git`（GitLab/Gitee/Forge）或 `dsh-github-bot`（GitHub），在代码评审后通过 `issue_link_pr` 与 `issue_update_status` 自动回写关联。
- **多凭据隔离**：使用 `dsh-keyseam` 为不同工单平台配置独立密钥槽位。

## FAQ

**为什么默认看不到 `issue_create` 和 `issue_update_status`？**
插件遵循三层只读默认安全模型（G5），`readOnly: true` 时仅注册只读工具，防止未授权对话误建或误关工单。

**同时使用禅道和 Jira 时需要安装两个插件吗？**
不需要，单个 `dsh-issues` 实例即可统一抽象 Jira、Linear、禅道与 Plane。

## 生态与互操作

`dsh-issues` 属于 [PerryLink](https://github.com/PerryLink) 维护的 DeepSeek Harness 插件家族，与 `dsh-keyseam`、`dsh-forge-git`、`dsh-github-bot` 原生协同。

## 开发与许可证

本地全量验证（类型检查、单元测试与 G1–G8 静态门禁）：

```bash
pnpm run check
```

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
