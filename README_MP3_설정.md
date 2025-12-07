# MP3 파일을 Public 폴더로 이동하기

## 1. 폴더 구조 변경

### 현재 구조 (문제 있음)
```
프로젝트/
├── src/
│   └── assets/
│       ├── shape-of-you.mp3
│       ├── blinding-lights.mp3
│       └── ...
├── index.html
└── songs.js
```

### 변경 후 구조 (권장)
```
프로젝트/
├── public/
│   └── audio/
│       ├── shape-of-you.mp3
│       ├── blinding-lights.mp3
│       └── ...
├── index.html
└── songs.js
```

## 2. 파일 이동 방법

### Windows
1. `src/assets` 폴더의 모든 `.mp3` 파일을 선택
2. `public/audio` 폴더로 복사 또는 이동
3. `src/assets` 폴더 삭제 (선택사항)

### 명령어로 이동 (PowerShell)
```powershell
# public/audio 폴더 생성
New-Item -ItemType Directory -Force -Path "public\audio"

# mp3 파일 이동
Move-Item -Path "src\assets\*.mp3" -Destination "public\audio\" -Force
```

## 3. songs.js 경로 수정

### 수정 전 (src/assets 사용)
```javascript
{
    id: 1,
    title: "Shape of You",
    artist: "Ed Sheeran",
    audioUrl: "/src/assets/shape-of-you.mp3",  // ❌ 배포 시 404 에러
    // ...
}
```

### 수정 후 (public 폴더 사용)
```javascript
{
    id: 1,
    title: "Shape of You",
    artist: "Ed Sheeran",
    audioUrl: "/audio/shape-of-you.mp3",  // ✅ 정적 에셋으로 처리
    // 또는
    audioUrl: "audio/shape-of-you.mp3",   // ✅ 상대 경로 (권장)
    // ...
}
```

## 4. 배포 환경별 경로 설정

### Vite 사용 시
- `public` 폴더의 파일은 빌드 시 루트로 복사됨
- 경로: `/audio/shape-of-you.mp3` 또는 `audio/shape-of-you.mp3`

### Next.js 사용 시
- `public` 폴더의 파일은 `/` 경로에서 접근 가능
- 경로: `/audio/shape-of-you.mp3`

### 순수 HTML/JS (현재 프로젝트)
- `public` 폴더를 웹 서버의 루트로 설정
- 경로: `audio/shape-of-you.mp3` (상대 경로 권장)

## 5. 경로 확인 방법

브라우저 개발자 도구(F12) → Network 탭에서:
- ✅ 성공: `200 OK` 상태 코드
- ❌ 실패: `404 Not Found` 상태 코드

## 6. 파일명 규칙

- 공백 대신 하이픈(-) 사용: `shape-of-you.mp3`
- 소문자 사용 권장
- 특수문자 피하기

