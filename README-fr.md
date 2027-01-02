<div align="center">

# dsh-issues

**Passerelle unifiée de suivi des tickets (Jira, Linear, ZenTao, Plane) pour DSH : normalisation des statuts, liaison MR/PR et protection lecture seule à 3 couches**

> Conçu pour Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-issue-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · **Français** · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Points forts

- **Normalisation canonique des statuts** : Unifie Jira, Linear, ZenTao et Plane dans une machine à états commune.
- **Lecture seule à 3 couches par défaut** : Démarre avec `readOnly: true` en exposant uniquement `issue_search` et `issue_get` ; en mode écriture, toute mutation requiert un `ctx.approval` Fail-Closed.
- **Liaison bidirectionnelle MR/PR** : Relie les tickets à `dsh-forge-git` et `dsh-github-bot` via `issue_link_pr`.
- **Authentification sans texte clair et résumés bornés** : Injecte les jetons côté hôte via `dsh-keyseam` (`perrylinkSecret`) avec garde SSRF et plafonne les résumés à `maxSummaryBytes` (`8192` octets).

## Démarrage rapide

Installez le plugin dans votre profil DSH :

```bash
dsh plugin --profile <name> add dsh-issues
```

Démarrez immédiatement en lecture seule avec `issue_search` et `issue_get`.

## Outils intégrés

| Outil | Par défaut (`readOnly: true`) | Rôle |
| --- | --- | --- |
| `issue_search` | Exposé (lecture seule) | Rechercher des tickets sur Jira, Linear, ZenTao et Plane avec statuts normalisés. |
| `issue_get` | Exposé (lecture seule) | Récupérer les détails, le statut et le contexte lié d'un ticket. |
| `issue_create` | Masqué (mode écriture + approbation) | Créer un nouveau ticket après `ctx.approval` Fail-Closed. |
| `issue_update_status` | Masqué (mode écriture + approbation) | Mettre à jour le statut d'un ticket via les états canoniques après `ctx.approval`. |
| `issue_add_comment` | Masqué (mode écriture + approbation) | Ajouter un commentaire à un ticket après `ctx.approval`. |
| `issue_link_pr` | Masqué (mode écriture + approbation) | Associer bidirectionnellement une MR/PR avec `dsh-forge-git` / `dsh-github-bot`. |

## Configuration

| Clé | Type | Défaut | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Active ou désactive le plugin `dsh-issues`. |
| `readOnly` | `boolean` | `true` | Lecture seule à 3 couches ; expose uniquement `issue_search` et `issue_get` lorsque `true`. |
| `maxSummaryBytes` | `number` | `8192` | Budget maximal en octets pour les résumés renvoyés au modèle (G8). |

Voir [docs/configuration.md](docs/configuration.md) pour tous les détails.

## Écosystème et périmètre de sécurité

- **Isolation des identifiants et garde SSRF** : Les jetons sont résolus côté hôte via `dsh-keyseam` (`perrylinkSecret`) avec protection SSRF sur les requêtes sortantes.
- **Écritures Fail-Closed** : Toute approbation indisponible ou refusée interrompt immédiatement la modification externe.

## Développement et licence

```bash
pnpm run check
```

Exécute le contrôle de types, la compilation, les tests unitaires, les portes `G1–G8` et la synchronisation des README en 11 langues. Voir [docs/MARKET-en.md](docs/MARKET-en.md) et [LICENSE](LICENSE).
