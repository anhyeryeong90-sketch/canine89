---
title: 정적 사이트 생성기란?
date: 2024-02-10
tags: [정적사이트, 웹개발, 기술]
category: 개발
---

정적 사이트 생성기(Static Site Generator)는 마크다운이나 템플릿 파일을 읽어서 정적 HTML 파일을 생성하는 도구입니다.

## 정적 사이트 생성기의 장점

### 1. 빠른 로딩 속도
- 서버 사이드 렌더링이 필요 없어 매우 빠릅니다
- CDN을 통해 전 세계 어디서나 빠르게 접근 가능

### 2. 보안
- 서버 사이드 코드가 없어 공격 벡터가 적습니다
- 데이터베이스가 필요 없습니다

### 3. 비용
- 호스팅 비용이 매우 저렴합니다
- GitHub Pages는 무료로 제공됩니다

### 4. 버전 관리
- 모든 콘텐츠가 파일로 관리되어 Git으로 버전 관리가 가능합니다

## 인기 있는 정적 사이트 생성기

1. **Jekyll** - Ruby 기반, GitHub Pages 기본 지원
2. **Hugo** - Go 기반, 매우 빠른 빌드 속도
3. **Gatsby** - React 기반, 현대적인 웹 기술 사용
4. **Next.js** - React 프레임워크, 정적 생성 지원

## 이 블로그는?

이 블로그는 Node.js로 직접 만든 커스텀 정적 사이트 생성기를 사용합니다. 
필요한 기능만 골라서 구현할 수 있어 유연성이 높습니다.

```javascript
// 빌드 스크립트 예시
const posts = loadMarkdownFiles();
const html = generateHTML(posts);
saveToBuildDirectory(html);
```

정적 사이트 생성기는 블로그, 문서 사이트, 포트폴리오 등 다양한 용도로 활용할 수 있습니다.
