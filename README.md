# Namu Hot Now - Unicorn Android Fix

유니콘 Pro 안드로이드 유저스크립트 환경에서 `Namu Hot Now`가 멈추는 문제를 줄이기 위한 호환 래퍼입니다.

GreasyFork의 `Namu Hot Now` 0.9.7.1을 기준으로 유니콘 Pro 안드로이드에서 실패하기 쉬운 호출 지점을 직접 바꾼 단일 파일 버전입니다. `@require`를 쓰지 않으므로 유니콘의 외부 의존 스크립트 로딩 문제를 피합니다.

## 설치

유니콘 Pro 안드로이드 유저스크립트 추가 화면에서 아래 raw 링크를 설치하세요.

https://raw.githubusercontent.com/goisbyhi/namu-hot-now-unicorn/main/namu-hot-now-unicorn.user.js

## 바꾼 점

- `GM_xmlhttpRequest` / `GM.xmlHttpRequest` 호환 래퍼를 추가했습니다.
- 아카라이브 앱 API 요청에 필요한 `User-Agent` 헤더가 유니콘 안드로이드에서 막혀도 작동하도록, `/b/namuhotnow` HTML 목록을 읽어 원본 스크립트가 기대하는 JSON 형태로 돌려줍니다.
- `GM.getValue` / `GM.setValue`가 실패하면 `localStorage`로 설정값을 보관합니다.
- `document-idle` 실행으로 너무 이른 주입 때문에 DOM 조회가 실패할 가능성을 낮췄습니다.
- 외부 `@require` 없이 설치 파일 하나만으로 실행되게 바꿨습니다.

## 원본

- GreasyFork: https://greasyfork.org/ko/scripts/486316-namu-hot-now
- Original author: KEMOMIMI
