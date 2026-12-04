# DeVine 백엔드 연동 명세

검토 요청 2건 · 2026-11-30 · 개발 서버 [OpenAPI v1.1.2](https://dev.devine.kr/v3/api-docs) 기준

아래 경로는 공통으로 `/api/v1`을 앞에 붙입니다. 새 필드명과 미입력 처리 방식은 프론트 제안입니다.

## 1. 프로젝트 한 줄 소개

홈·탐색·추천 카드에 프로젝트 작성자가 입력한 한 줄 소개를 표시합니다. 현재 API는 상세의 소개 본문을 `content`로 제공하며, 등록·수정 및 카드 응답 계약에는 별도 한 줄 소개 필드가 없습니다.

### 등록·수정 요청

- `POST /projects`, `PATCH /projects/{projectId}`에 `summary`를 추가해 주세요.
- `summary`는 일반 텍스트입니다. 등록 시 미입력 값은 `null`, 수정 시 필드를 생략하면 기존 값 유지, 명시적으로 `null`을 보내면 삭제하는 방식으로 제안합니다.
- 프론트에서는 한 줄 소개 입력과 수정 화면의 초기값을 연결합니다.

추가 필드 예시

```json
{
  "summary": "팀 일정과 업무를 한곳에서 관리하는 협업 플랫폼"
}
```

### 조회 응답

| 화면 | API | 추가 필드 위치 |
|---|---|---|
| 프로젝트 상세 | `GET /projects/{projectId}` | `result.summary` |
| 탐색·홈 최신 목록 | `GET /projects` | `result.projects.content[]`의 각 항목 |
| 홈 주목 목록 | `GET /projects/weekly-best` | `result.projects[]`의 각 항목 |
| 추천 목록·프리뷰 | `GET /projects/recommend`, `GET /projects/recommend/preview` | `result.projects[]`의 각 항목 |

**완료 기준** · 저장한 소개가 상세와 각 목록에 동일하게 반환되고, 기존 프로젝트는 미입력 시 `summary: null`을 반환합니다.

## 2. 지원 현황 메시지와 포지션

지원·제안 내역을 열면 해당 건의 메시지 원문과 포지션을 표시합니다. 현재 지원 등록은 `part`만 받고, 제안 등록은 이미 `content`로 메시지를 받습니다. PM 목록의 `body`는 개발자 자기소개이고, 개발자 목록의 `positions[]`는 프로젝트 전체 모집 분야입니다.

### 지원 등록 요청

`POST /matching/applications/projects/{projectId}`에 선택 필드 `content`를 추가해 주세요. 입력한 메시지는 일반 텍스트로 저장합니다.

```json
{
  "part": "FRONTEND",
  "content": "React 기반 협업 화면 구현 경험이 있어 지원합니다."
}
```

이번 요청은 **최초 지원 시 메시지 작성**을 기준으로 합니다. 기존 지원 수정 API인 `PATCH /matching/applications/projects/{projectId}`는 대기 중인 지원의 포지션을 바꾸는 흐름이며, 메시지 편집은 별도 기능입니다. 포지션을 바꿔도 저장된 메시지는 유지해 주세요.

### 지원 현황 조회 응답

| 목록 | API | 추가·사용할 필드 |
|---|---|---|
| PM이 받은 지원 | `GET /matching/pm/applications` | 지원 원문 `matchingMessage` 추가. 기존 `part`, `partName` 사용 |
| PM이 보낸 제안 | `GET /matching/pm/proposed-developers` | 저장된 제안 원문 `matchingMessage` 추가. 기존 `part`, `partName` 사용 |
| 개발자가 보낸 지원 | `GET /matching/developer/applications` | 지원 원문 `matchingMessage` 및 해당 건의 `part`, `partName` 추가 |
| 개발자가 받은 제안 | `GET /matching/developer/received-proposals` | 해당 건의 `part`, `partName` 추가. 제안 원문은 기존 `content` 사용 |

PM은 `result.developers.content[]`, 개발자는 `result.projects.content[]`의 각 항목에 적용합니다. 원문이 없는 기존 내역은 `matchingMessage: null`로 제안합니다.

개발자가 보낸 지원 항목에 추가할 필드 예시

```json
{
  "part": "FRONTEND",
  "partName": "프론트엔드",
  "matchingMessage": "React 기반 협업 화면 구현 경험이 있어 지원합니다."
}
```

**완료 기준** · 같은 지원·제안 건을 양쪽에서 열었을 때 원문과 포지션이 일치합니다. 여러 포지션을 모집하는 프로젝트에서도 지원·제안 당시 선택한 포지션을 반환합니다.
