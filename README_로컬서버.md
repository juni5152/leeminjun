# 로컬 개발 서버 설정 가이드

로컬호스트에서 CORS 문제를 해결하기 위한 개발 서버 설정 방법입니다.

## 방법 1: Python 서버 사용 (권장)

Python 3가 설치되어 있다면:

```bash
cd "내 프로젝트"
python server.py
```

또는

```bash
python3 server.py
```

브라우저에서 `http://localhost:8000` 접속

## 방법 2: Node.js 서버 사용

Node.js가 설치되어 있다면:

```bash
cd "내 프로젝트"
node server.js
```

또는 http-server 사용:

```bash
npx http-server -p 8000 --cors
```

브라우저에서 `http://localhost:8000` 접속

## 방법 3: VS Code Live Server 확장 사용

1. VS Code에서 "Live Server" 확장 설치
2. `index.html` 파일에서 우클릭
3. "Open with Live Server" 선택

## 방법 4: 간단한 HTTP 서버 (Python)

```bash
cd "내 프로젝트"
python -m http.server 8000
```

## 주의사항

- 파일을 직접 열지 말고 (`file://`), 반드시 HTTP 서버를 통해 접속해야 합니다.
- CORS 문제는 브라우저의 보안 정책 때문입니다.
- 배포 환경에서는 HTTPS를 사용하므로 문제가 없습니다.

