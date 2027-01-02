<div align="center">

# dsh-issues

**DSH 多研发工单系统统一桥（Jira / Linear / 禅道 / Plane）：状态机归一化、MR/PR 双向关联与三层只读防绕过**

> 适用于 Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-issue-bridge`

**简体中文** · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 核心亮点

- **多平台统一状态机**：打通 Jira、Linear、禅道（ZenTao）与 Plane，按统一语义检索与流转工单状态。
- **三层只读默认保护**：默认 `readOnly: true` 仅暴露 `issue_search` 与 `issue_get`；开启写模式后，新建、改状态、评论与关联 PR 全部强制走 Fail-Closed `ctx.approval`。
- **MR/PR 双向追踪**：通过 `issue_link_pr` 与 `dsh-forge-git` / `dsh-github-bot` 双向绑定需求单与代码评审。
- **零明文凭据与摘要限流**：通过 `dsh-keyseam`（`perrylinkSecret`）宿主侧注入凭据并内置 SSRF 守卫，返回摘要受 `maxSummaryBytes`（默认 `8192` 字节）硬上限约束。

## 快速开始

在目标 DSH Profile 中安装插件：

```bash
dsh plugin --profile <name> add dsh-issues
```

安装后即可在默认只读模式下使用 `issue_search` 与 `issue_get` 跨平台检索和查看工单。

## 内置工具

| 工具名 | 默认状态（`readOnly: true`） | 说明 |
| --- | --- | --- |
| `issue_search` | 开放（只读） | 跨 Jira、Linear、禅道与 Plane 检索工单并归一化状态。 |
| `issue_get` | 开放（只读） | 读取单个工单详情、状态与关联上下文。 |
| `issue_create` | 隐藏（写模式 + 审批） | 经 Fail-Closed `ctx.approval` 后创建新工单。 |
| `issue_update_status` | 隐藏（写模式 + 审批） | 按统一状态语义更新工单状态（需 `ctx.approval`）。 |
| `issue_add_comment` | 隐藏（写模式 + 审批） | 向工单追加评论（需 `ctx.approval`）。 |
| `issue_link_pr` | 隐藏（写模式 + 审批） | 与 `dsh-forge-git` / `dsh-github-bot` 双向关联 MR/PR（需 `ctx.approval`）。 |

## 配置说明

| 键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | 是否启用 `dsh-issues` 插件。 |
| `readOnly` | `boolean` | `true` | 三层只读默认保护，为 `true` 时仅暴露 `issue_search` 与 `issue_get`。 |
| `maxSummaryBytes` | `number` | `8192` | 单次工具返回摘要的最大字节数上限（G8）。 |

完整配置与状态机说明见 [docs/configuration.md](docs/configuration.md)。

## 生态协同与安全边界

- **凭证隔离与 SSRF 守卫**：API Token 全部由 `dsh-keyseam`（`perrylinkSecret`）宿主侧解析，网络请求内置 SSRF 防护。
- **失败即拒写边界**：审批通道不可用或被拒时一律 Fail-Closed 中止外部工单变更。

## 开发校验与许可证

```bash
pnpm run check
```

串联执行类型检查、构建、单元测试、`G1–G8` 门禁与 11 语 README 同步校验。市场页见 [docs/MARKET-zh.md](docs/MARKET-zh.md)，许可协议见 [LICENSE](LICENSE)。
