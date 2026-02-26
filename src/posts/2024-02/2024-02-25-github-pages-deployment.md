---
title: GitHub Pages로 블로그 배포하기
date: 2024-02-25
tags: [GitHub, 배포, 호스팅]
category: 개발
---

GitHub Pages는 GitHub에서 제공하는 무료 정적 웹사이트 호스팅 서비스입니다.

## GitHub Pages의 장점

- **완전 무료**: 개인 프로젝트와 조직 프로젝트 모두 무료
- **쉬운 설정**: 몇 번의 클릭만으로 설정 가능
- **자동 배포**: GitHub Actions를 사용하면 자동으로 배포 가능
- **커스텀 도메인**: 자신의 도메인을 연결할 수 있음

## 배포 방법

### 1. 저장소 생성
GitHub에 새 저장소를 생성합니다.

### 2. 빌드 결과물 푸시
빌드된 파일들을 `gh-pages` 브랜치에 푸시하거나, 
GitHub Actions를 사용하여 자동으로 배포할 수 있습니다.

### 3. 설정
저장소 Settings > Pages에서 소스 브랜치를 선택합니다.

## GitHub Actions 사용

`.github/workflows/deploy.yml` 파일을 만들어 자동 배포를 설정할 수 있습니다.

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      - name: Install dependencies
        run: npm install
      - name: Build
        run: npm run build
      - name: Deploy
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./build
```

이렇게 설정하면 `main` 브랜치에 푸시할 때마다 자동으로 빌드되고 배포됩니다!
