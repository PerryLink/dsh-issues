<div align="center">

# dsh-issues

**DSH 多研發工單系統統一橋（Jira / Linear / 禪道 / Plane）：狀態機歸一化、MR/PR 雙向關聯與三層唯讀防繞過**

> 適用於 Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-issue-bridge`

[简体中文](README.md) · [English](README-en.md) · **繁體中文** · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 核心亮點

- **多平台統一狀態機**：打通 Jira、Linear、禪道（ZenTao）與 Plane，以統一語意檢索與流轉工單狀態。
- **三層唯讀預設保護**：預設 `readOnly: true` 僅開放 `issue_search` 與 `issue_get`；開啟寫入模式後，建立、變更狀態、留言與關聯 PR 皆須經 Fail-Closed `ctx.approval`。
- **MR/PR 雙向追蹤**：透過 `issue_link_pr` 與 `dsh-forge-git` / `dsh-github-bot` 雙向綁定需求單與程式碼審查。
- **零明文憑證與摘要限流**：透過 `dsh-keyseam`（`perrylinkSecret`）宿主側注入憑證並內建 SSRF 守衛，摘要受 `maxSummaryBytes`（預設 `8192` 位元組）上限約束。

## 快速開始

於目標 DSH Profile 安裝外掛：

```bash
dsh plugin --profile <name> add dsh-issues
```

安裝後即可於預設唯讀模式下呼叫 `issue_search` 與 `issue_get`。

## 內建工具

| 工具名 | 預設狀態（`readOnly: true`） | 說明 |
| --- | --- | --- |
| `issue_search` | 開放（唯讀） | 跨 Jira、Linear、禪道與 Plane 檢索工單並歸一化狀態。 |
| `issue_get` | 開放（唯讀） | 讀取單一工單詳情、狀態與關聯脈絡。 |
| `issue_create` | 隱藏（寫入模式 + 審批） | 經 Fail-Closed `ctx.approval` 後建立新工單。 |
| `issue_update_status` | 隱藏（寫入模式 + 審批） | 依統一狀態語意更新工單狀態（須 `ctx.approval`）。 |
| `issue_add_comment` | 隱藏（寫入模式 + 審批） | 為工單新增留言（須 `ctx.approval`）。 |
| `issue_link_pr` | 隱藏（寫入模式 + 審批） | 與 `dsh-forge-git` / `dsh-github-bot` 雙向關聯 MR/PR（須 `ctx.approval`）。 |

## 配置說明

| 鍵 | 型別 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | 是否啟用 `dsh-issues` 外掛。 |
| `readOnly` | `boolean` | `true` | 三層唯讀預設保護，為 `true` 時僅開放 `issue_search` 與 `issue_get`。 |
| `maxSummaryBytes` | `number` | `8192` | 單次工具回傳摘要的最大位元組上限（G8）。 |

完整配置請參閱 [docs/configuration.md](docs/configuration.md)。

## 生態協同與安全邊界

- **憑證隔離與 SSRF 守衛**：API Token 皆由 `dsh-keyseam`（`perrylinkSecret`）宿主側解析，網路請求內建 SSRF 防護。
- **失敗即拒寫入邊界**：審批通道不可用或遭拒時一律 Fail-Closed 中止變更。

## 開發校驗與授權條款

```bash
pnpm run check
```

依序執行型別檢查、建置、單元測試、`G1–G8` 門禁與 11 語 README 同步校驗。市場簡介見 [docs/MARKET-zh.md](docs/MARKET-zh.md)，授權條款見 [LICENSE](LICENSE)。
