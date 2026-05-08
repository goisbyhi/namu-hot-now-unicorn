# Namu Hot Now - Unicorn Android Fix

유니콘 Pro 안드로이드 유저스크립트 환경에서 `Namu Hot Now`가 멈추는 문제를 줄이기 위한 호환 래퍼입니다.

원본 스크립트는 GreasyFork의 `Namu Hot Now`를 그대로 `@require`로 불러옵니다. 이 저장소는 원본 전체를 재배포하지 않고, 유니콘 프로에서 실패하기 쉬운 아카라이브 앱 API 요청만 HTML 목록 기반 응답으로 바꿔 주는 `unicorn-compat.js`를 먼저 주입합니다.

## 설치

유니콘 Pro 안드로이드 유저스크립트 추가 화면에서 아래 raw 링크를 설치하세요.

https://raw.githubusercontent.com/goisbyhi/namu-hot-now-unicorn/main/namu-hot-now-unicorn.user.js

## 바꾼 점

- `GM_xmlhttpRequest` / `GM.xmlHttpRequest` 호환 래퍼를 추가했습니다.
- 아카라이브 앱 API 요청에 필요한 `User-Agent` 헤더가 유니콘 안드로이드에서 막혀도 작동하도록, `/b/namuhotnow` HTML 목록을 읽어 원본 스크립트가 기대하는 JSON 형태로 돌려줍니다.
- `GM.getValue` / `GM.setValue`가 실패하면 `localStorage`로 설정값을 보관합니다.
- `document-idle` 실행으로 너무 이른 주입 때문에 DOM 조회가 실패할 가능성을 낮췄습니다.

## 원본

- GreasyFork: https://greasyfork.org/ko/scripts/486316-namu-hot-now
- Original author: KEMOMIMI
