<div align="center">

# dsh-issues

**Einheitliche Issue-Tracker-Brücke (Jira, Linear, ZenTao, Plane) für DSH: Statusnormalisierung, MR/PR-Verknüpfung und 3-stufiger Schreibschutz**

> Entwickelt für Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-issue-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · **Deutsch** · [Русский](README-ru.md)

</div>

## Highlights

- **Kanonische Statusnormalisierung**: Verbindet Jira, Linear, ZenTao und Plane über eine einheitliche Zustandsmaschine.
- **3-stufiger Nur-Lese-Standard**: Startet mit `readOnly: true` und gibt nur `issue_search` sowie `issue_get` frei; im Schreibmodus erfordert jede Änderung eine Fail-Closed-Freigabe über `ctx.approval`.
- **Bidirektionale MR/PR-Verknüpfung**: Verbindet Issues über `issue_link_pr` mit `dsh-forge-git` und `dsh-github-bot`.
- **Klartextfreie Authentifizierung & begrenzte Zusammenfassungen**: Tokens werden hostseitig über `dsh-keyseam` (`perrylinkSecret`) mit SSRF-Schutz aufgelöst; Ausgaben sind auf `maxSummaryBytes` (`8192` Bytes) begrenzt.

## Schnellstart

Installiere das Plugin in deinem DSH-Profil:

```bash
dsh plugin --profile <name> add dsh-issues
```

Starte direkt im Nur-Lese-Modus mit `issue_search` und `issue_get`.

## Integrierte Werkzeuge

| Werkzeug | Standard (`readOnly: true`) | Zweck |
| --- | --- | --- |
| `issue_search` | Freigegeben (Nur-Lese) | Issues in Jira, Linear, ZenTao und Plane mit normalisiertem Status durchsuchen. |
| `issue_get` | Freigegeben (Nur-Lese) | Issue-Details, Status und verknüpften Kontext abrufen. |
| `issue_create` | Ausgeblendet (Schreibmodus + Freigabe) | Neues Issue nach Fail-Closed `ctx.approval` anlegen. |
| `issue_update_status` | Ausgeblendet (Schreibmodus + Freigabe) | Issue-Status anhand kanonischer Zustände nach `ctx.approval` aktualisieren. |
| `issue_add_comment` | Ausgeblendet (Schreibmodus + Freigabe) | Kommentar nach `ctx.approval` zu einem Issue hinzufügen. |
| `issue_link_pr` | Ausgeblendet (Schreibmodus + Freigabe) | MR/PR bidirektional mit `dsh-forge-git` / `dsh-github-bot` verknüpfen. |

## Konfiguration

| Schlüssel | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Aktiviert oder deaktiviert das Plugin `dsh-issues`. |
| `readOnly` | `boolean` | `true` | 3-stufiger Nur-Lese-Standard; gibt bei `true` nur `issue_search` und `issue_get` frei. |
| `maxSummaryBytes` | `number` | `8192` | Maximales Byte-Budget für an das Modell zurückgegebene Zusammenfassungen (G8). |

Vollständige Details findest du in [docs/configuration.md](docs/configuration.md).

## Ökosystem & Sicherheitsgrenze

- **Zugangsdaten-Isolation & SSRF-Schutz**: Tokens werden hostseitig über `dsh-keyseam` (`perrylinkSecret`) mit SSRF-Schutz für ausgehende Anfragen aufgelöst.
- **Fail-Closed-Schreibvorgänge**: Bei fehlender oder abgelehnter Freigabe wird jede externe Änderung sofort abgebrochen.

## Entwicklung & Lizenz

```bash
pnpm run check
```

Führt Typecheck, Build, Unit-Tests, `G1–G8`-Gates und die 11-sprachige README-Synchronitätsprüfung aus. Siehe [docs/MARKET-en.md](docs/MARKET-en.md) und [LICENSE](LICENSE).
