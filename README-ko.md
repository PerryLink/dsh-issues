<div align="center">

# dsh-issues

**DSH 통합 이슈 트래커 브리지(Jira / Linear / ZenTao / Plane): 상태 정규화, MR/PR 양방향 연결, 3중 읽기 전용 보호**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` 지원 · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-issue-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · **한국어** · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 주요 특징

- **표준 상태 정규화**: Jira, Linear, ZenTao, Plane을 통합 상태 머신으로 조회하고 관리합니다.
- **3중 읽기 전용 기본 보호**: 기본 `readOnly: true`에서 `issue_search`와 `issue_get`만 노출하며, 쓰기 모드에서도 모든 변경은 Fail-Closed `ctx.approval`이 필수입니다.
- **MR/PR 양방향 연결**: `issue_link_pr`로 `dsh-forge-git` / `dsh-github-bot`과 이슈-PR을 연결합니다.
- **제로 평문 인증 및 요약 제한**: `dsh-keyseam`(`perrylinkSecret`)으로 토큰을 주입하고 SSRF 방어와 `maxSummaryBytes`(기본 `8192`바이트) 상한을 적용합니다.

## 빠른 시작

DSH 프로필에 플러그인을 설치합니다:

```bash
dsh plugin --profile <name> add dsh-issues
```

기본 읽기 전용 모드에서 `issue_search`와 `issue_get`을 바로 사용할 수 있습니다.

## 내장 도구

| 도구 | 기본 상태(`readOnly: true`) | 설명 |
| --- | --- | --- |
| `issue_search` | 공개(읽기 전용) | Jira, Linear, ZenTao, Plane 이슈 검색 및 상태 정규화. |
| `issue_get` | 공개(읽기 전용) | 단일 이슈 상세 정보, 상태 및 연관 컨텍스트 조회. |
| `issue_create` | 숨김(쓰기 모드 + 승인) | Fail-Closed `ctx.approval` 후 새 이슈 생성. |
| `issue_update_status` | 숨김(쓰기 모드 + 승인) | 표준 상태 의미로 이슈 상태 갱신(`ctx.approval` 필수). |
| `issue_add_comment` | 숨김(쓰기 모드 + 승인) | 이슈에 댓글 추가(`ctx.approval` 필수). |
| `issue_link_pr` | 숨김(쓰기 모드 + 승인) | `dsh-forge-git` / `dsh-github-bot`과 MR/PR 양방향 연결. |

## 설정

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | `dsh-issues` 플러그인 활성화 여부입니다. |
| `readOnly` | `boolean` | `true` | 3중 읽기 전용 보호(`true`일 때 `issue_search`, `issue_get`만 노출). |
| `maxSummaryBytes` | `number` | `8192` | 모델에 반환할 요약의 최대 바이트 한도입니다(G8). |

자세한 옵션은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 생태계 연동 및 보안 경계

- **자격 증명 격리 및 SSRF 방어**: 토큰은 `dsh-keyseam`(`perrylinkSecret`)으로 호스트 측에서 해결되며 SSRF 검사를 적용합니다.
- **Fail-Closed 쓰기 제어**: 승인이 거부되거나 불가하면 외부 이슈 변경을 즉시 중단합니다.

## 개발 및 라이선스

```bash
pnpm run check
```

타입 검사, 빌드, 단위 테스트, `G1–G8` 게이트 및 11개 언어 README 동기화 검사를 실행합니다. [docs/MARKET-en.md](docs/MARKET-en.md)와 [LICENSE](LICENSE)를 참고하세요.
