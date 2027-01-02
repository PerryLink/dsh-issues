<div align="center">

# dsh-issues

**Ponte unificada de rastreamento de issues (Jira, Linear, ZenTao, Plane) para DSH: normalização de status, vínculo de MR/PR e proteção somente leitura em 3 camadas**

> Feito para Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-issue-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · **Português** · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Destaques

- **Normalização canônica de status**: Integra Jira, Linear, ZenTao e Plane em uma máquina de estados unificada.
- **Padrão somente leitura em 3 camadas**: Inicia com `readOnly: true`, expondo apenas `issue_search` e `issue_get`; no modo de escrita, toda alteração exige `ctx.approval` Fail-Closed.
- **Vínculo bidirecional de MR/PR**: Conecta issues ao `dsh-forge-git` e ao `dsh-github-bot` via `issue_link_pr`.
- **Autenticação sem texto simples e resumos limitados**: Injeta tokens no host via `dsh-keyseam` (`perrylinkSecret`) com proteção SSRF e limita resumos a `maxSummaryBytes` (`8192` bytes).

## Início rápido

Instale o plugin no seu perfil DSH:

```bash
dsh plugin --profile <name> add dsh-issues
```

Comece imediatamente em modo somente leitura com `issue_search` e `issue_get`.

## Ferramentas integradas

| Ferramenta | Padrão (`readOnly: true`) | Finalidade |
| --- | --- | --- |
| `issue_search` | Exposta (somente leitura) | Pesquisar issues no Jira, Linear, ZenTao e Plane com status normalizados. |
| `issue_get` | Exposta (somente leitura) | Obter detalhes, status e contexto vinculado da issue. |
| `issue_create` | Oculta (modo escrita + aprovação) | Criar uma nova issue após `ctx.approval` Fail-Closed. |
| `issue_update_status` | Oculta (modo escrita + aprovação) | Atualizar o status da issue com estados canônicos após `ctx.approval`. |
| `issue_add_comment` | Oculta (modo escrita + aprovação) | Adicionar comentário a uma issue após `ctx.approval`. |
| `issue_link_pr` | Oculta (modo escrita + aprovação) | Vincular MR/PR bidirecionalmente com `dsh-forge-git` / `dsh-github-bot`. |

## Configuração

| Chave | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Ativa ou desativa o plugin `dsh-issues`. |
| `readOnly` | `boolean` | `true` | Padrão somente leitura em 3 camadas; expõe apenas `issue_search` e `issue_get` quando `true`. |
| `maxSummaryBytes` | `number` | `8192` | Limite máximo em bytes para resumos retornados ao modelo (G8). |

Consulte [docs/configuration.md](docs/configuration.md) para detalhes completos.

## Ecossistema e fronteira de segurança

- **Isolamento de credenciais e proteção SSRF**: Tokens são resolvidos no host via `dsh-keyseam` (`perrylinkSecret`) com guarda SSRF nas requisições de saída.
- **Escritas Fail-Closed**: Qualquer aprovação indisponível ou recusada aborta imediatamente a operação no rastreador externo.

## Desenvolvimento e licença

```bash
pnpm run check
```

Executa typecheck, build, testes unitários, gates `G1–G8` e verificação sincronizada dos READMEs em 11 idiomas. Veja [docs/MARKET-en.md](docs/MARKET-en.md) e [LICENSE](LICENSE).
