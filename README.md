# 정적 블로그 생성기

마크다운으로 글을 작성하고 정적 HTML로 빌드하여 GitHub Pages에 호스팅할 수 있는 블로그 생성기입니다.

## 주요 기능

- ✅ 정적 페이지 빌드 (GitHub Pages 호스팅)
- ✅ 마크다운 기반 글 작성 및 렌더링
- ✅ Home, About, Blog 메뉴
- ✅ 월별 파일 관리 (YYYY-MM-DD-title.md 형식)
- ✅ 태그 및 카테고리 분류
- ✅ 아름다운 모던 디자인
- ✅ 반응형 레이아웃

## 설치

```bash
npm install
```

## 사용법

### 1. 포스트 작성

`src/posts/` 디렉토리에 **연-월 형식의 폴더**(`YYYY-MM`)를 만들고, 그 안에 마크다운 파일을 생성합니다. 파일명은 `YYYY-MM-DD-title.md` 형식을 사용합니다.

예시:
- `src/posts/2024-01/2024-01-15-welcome-to-blog.md`
- `src/posts/2024-02/2024-02-10-static-site-generator.md`

빌드 스크립트는 재귀적으로 모든 폴더를 탐색하므로, 연-월 폴더 구조로 글을 정리할 수 있습니다.

마크다운 파일의 frontmatter에 메타데이터를 추가합니다:

```markdown
---
title: 포스트 제목
date: 2024-01-15
tags: [태그1, 태그2]
category: 카테고리명
---

포스트 내용...
```

### 2. About 페이지 작성

`src/pages/about.md` 파일을 편집하여 About 페이지 내용을 작성합니다.

### 3. 빌드

```bash
npm run build
```

빌드 결과물은 `build/` 디렉토리에 생성됩니다.

### 4. 로컬 테스트

빌드된 파일을 로컬에서 테스트하려면 간단한 HTTP 서버를 사용할 수 있습니다:

```bash
# Python 3
cd build
python -m http.server 8000

# 또는 Node.js (http-server 설치 필요)
npx http-server build -p 8000
```

브라우저에서 `http://localhost:8000`으로 접속하여 확인할 수 있습니다.

## GitHub Pages 배포

### 자동 배포 (GitHub Actions)

1. GitHub 저장소를 생성합니다.
2. 코드를 푸시합니다:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/username/repo-name.git
   git push -u origin main
   ```
3. GitHub 저장소 Settings > Pages에서:
   - Source를 "GitHub Actions"로 선택합니다.
4. `main` 브랜치에 푸시하면 자동으로 빌드되고 배포됩니다.

### 수동 배포

1. 빌드를 실행합니다:
   ```bash
   npm run build
   ```
2. `build/` 디렉토리의 내용을 `gh-pages` 브랜치에 푸시합니다.

## 프로젝트 구조

```
.
├── build.js              # 빌드 스크립트
├── package.json
├── src/
│   ├── posts/            # 마크다운 포스트 파일 (연-월 폴더 구조)
│   │   ├── 2024-01/     # 2024년 1월 포스트
│   │   └── 2024-02/     # 2024년 2월 포스트
│   └── pages/            # 페이지 파일 (about.md 등)
├── templates/            # HTML 템플릿
├── public/               # 정적 파일 (CSS, 이미지 등)
├── build/                # 빌드 결과물 (Git에 추가하지 않음)
└── .github/
    └── workflows/
        └── deploy.yml    # GitHub Actions 배포 설정
```

## 커스터마이징

### 사이트 제목 변경

`build.js` 파일에서 `siteTitle` 변수를 찾아 수정하거나, 템플릿 파일에서 `{{siteTitle}}`을 직접 수정할 수 있습니다.

### 스타일 변경

`public/styles.css` 파일을 편집하여 디자인을 커스터마이징할 수 있습니다.

### 템플릿 수정

`templates/` 디렉토리의 HTML 파일을 수정하여 레이아웃을 변경할 수 있습니다.

## 라이선스

MIT
