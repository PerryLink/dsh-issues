<div align="center">

# dsh-issues

**DSH 向け統合課題トラッカーブリッジ（Jira / Linear / ZenTao / Plane）：ステータス正規化、MR/PR 双方向連携、3 層読み取り専用保護**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` 対応 · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-issue-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · **日本語** · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 主な特徴

- **統一ステータスモデル**：Jira・Linear・ZenTao・Plane を横断検索し、共通ステータスへ正規化します。
- **3 層読み取り専用保護**：既定 `readOnly: true` では `issue_search` と `issue_get` のみ公開。書き込み有効時も全操作で Fail-Closed `ctx.approval` を必須とします。
- **MR/PR 双方向リンク**：`issue_link_pr` で `dsh-forge-git` / `dsh-github-bot` と双方向に関連付けます。
- **ゼロ平文認証＆要約サイズ制限**：`dsh-keyseam`（`perrylinkSecret`）でトークンをホスト側注入し、要約を `maxSummaryBytes`（既定 `8192` バイト）以下に抑えます。

## クイックスタート

DSH プロファイルにプラグインを追加します：

```bash
dsh plugin --profile <name> add dsh-issues
```

既定の読み取り専用モードで `issue_search` と `issue_get` をすぐに利用できます。

## 組み込みツール

| ツール | 既定状態（`readOnly: true`） | 役割 |
| --- | --- | --- |
| `issue_search` | 公開（読み取り専用） | Jira・Linear・ZenTao・Plane を横断検索してステータスを正規化。 |
| `issue_get` | 公開（読み取り専用） | 単一課題の詳細・状態・関連コンテキストを取得。 |
| `issue_create` | 非表示（書き込み＋承認） | Fail-Closed `ctx.approval` 後に新規課題を作成。 |
| `issue_update_status` | 非表示（書き込み＋承認） | 統一ステータス語彙で状態を更新（要 `ctx.approval`）。 |
| `issue_add_comment` | 非表示（書き込み＋承認） | 課題へコメントを追加（要 `ctx.approval`）。 |
| `issue_link_pr` | 非表示（書き込み＋承認） | `dsh-forge-git` / `dsh-github-bot` と MR/PR を双方向リンク。 |

## 設定

| キー | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | `dsh-issues` プラグインの有効／無効を切り替えます。 |
| `readOnly` | `boolean` | `true` | 3 層読み取り専用保護（`true` 時は `issue_search` と `issue_get` のみ公開）。 |
| `maxSummaryBytes` | `number` | `8192` | モデルへ返す要約の最大バイト数（G8）。 |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## エコシステムとセキュリティ境界

- **認証分離＆SSRF 防御**：トークンは `dsh-keyseam`（`perrylinkSecret`）でホスト側解決され、通信に SSRF ガードを適用します。
- **Fail-Closed 書き込み制御**：承認不可または拒否時は即座に課題変更を中断します。

## 開発とライセンス

```bash
pnpm run check
```

型チェック、ビルド、テスト、`G1–G8` ゲート、11 言語 README 同期チェックを実行します。[docs/MARKET-en.md](docs/MARKET-en.md) と [LICENSE](LICENSE) を参照してください。
