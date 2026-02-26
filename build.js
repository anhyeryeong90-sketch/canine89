const fs = require('fs-extra');
const path = require('path');
const matter = require('gray-matter');
const { marked } = require('marked');
const hljs = require('highlight.js');

// Highlight.js 설정
marked.setOptions({
  highlight: function(code, lang) {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return hljs.highlight(code, { language: lang }).value;
      } catch (err) {}
    }
    return hljs.highlightAuto(code).value;
  },
  breaks: true,
  gfm: true
});

// 디렉토리 구조
const DIRS = {
  posts: 'src/posts',
  pages: 'src/pages',
  templates: 'templates',
  public: 'public',
  build: 'build'
};

// 템플릿 읽기 함수
function readTemplate(name) {
  return fs.readFileSync(path.join(DIRS.templates, `${name}.html`), 'utf-8');
}

// Slug 생성 함수 (URL-safe)
function toSlug(str) {
  return str
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

// 포스트 데이터 구조
let allPosts = [];
let tagsIndex = {};
let categoriesIndex = {};

// 마크다운 파일 파싱
function parsePost(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const { data, content: markdown } = matter(content);
  
  // 파일명에서 날짜 추출 (YYYY-MM-DD-title.md)
  const fileName = path.basename(filePath, '.md');
  const dateMatch = fileName.match(/^(\d{4}-\d{2}-\d{2})/);
  
  const post = {
    title: data.title || fileName,
    date: data.date || (dateMatch ? dateMatch[1] : new Date().toISOString().split('T')[0]),
    tags: data.tags || [],
    category: data.category || 'Uncategorized',
    content: marked(markdown),
    slug: fileName.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, ''),
    fileName: fileName
  };
  
  // 날짜별 그룹화를 위한 연도/월 추출
  const dateObj = new Date(post.date);
  post.year = dateObj.getFullYear();
  post.month = dateObj.getMonth() + 1;
  post.yearMonth = `${post.year}-${String(post.month).padStart(2, '0')}`;
  
  return post;
}

// 재귀적으로 마크다운 파일 찾기
function findMarkdownFiles(dir) {
  let files = [];
  const items = fs.readdirSync(dir);
  
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      // 디렉토리인 경우 재귀적으로 탐색
      files = files.concat(findMarkdownFiles(fullPath));
    } else if (item.endsWith('.md')) {
      // 마크다운 파일인 경우 추가
      files.push(fullPath);
    }
  }
  
  return files;
}

// 모든 포스트 읽기
function loadPosts() {
  if (!fs.existsSync(DIRS.posts)) {
    fs.mkdirSync(DIRS.posts, { recursive: true });
    return;
  }
  
  // 재귀적으로 모든 마크다운 파일 찾기
  const files = findMarkdownFiles(DIRS.posts);
  
  allPosts = files.map(parsePost)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  
  // 태그 및 카테고리 인덱스 생성
  allPosts.forEach(post => {
    post.tags.forEach(tag => {
      if (!tagsIndex[tag]) tagsIndex[tag] = [];
      tagsIndex[tag].push(post);
    });
    
    const cat = post.category;
    if (!categoriesIndex[cat]) categoriesIndex[cat] = [];
    categoriesIndex[cat].push(post);
  });
}

// 템플릿 렌더링
function renderTemplate(template, data) {
  let html = template;
  Object.keys(data).forEach(key => {
    const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
    html = html.replace(regex, data[key]);
  });
  return html;
}

// 포스트 페이지 생성
function generatePostPage(post) {
  const template = readTemplate('post');
  
  const tagsHtml = post.tags.map(tag => 
    `<a href="/tags/${toSlug(tag)}.html" class="tag">${tag}</a>`
  ).join('');
  
  const categorySlug = toSlug(post.category);
  
  const data = {
    title: post.title,
    date: post.date,
    category: post.category,
    categorySlug: categorySlug,
    tags: tagsHtml,
    content: post.content,
    siteTitle: 'My Blog'
  };
  
  const html = renderTemplate(template, data);
  const outputPath = path.join(DIRS.build, 'posts', `${post.fileName}.html`);
  fs.ensureDirSync(path.dirname(outputPath));
  fs.writeFileSync(outputPath, html);
}

// 블로그 목록 페이지 생성
function generateBlogPage() {
  const template = readTemplate('blog');
  
  const postsHtml = allPosts.map(post => {
    const excerpt = post.content.substring(0, 200).replace(/<[^>]*>/g, '') + '...';
    const tagsHtml = post.tags.map(tag => 
      `<span class="tag">${tag}</span>`
    ).join('');
    
    return `
      <article class="post-card">
        <div class="post-meta">
          <span class="post-date">${post.date}</span>
          <span class="post-category">${post.category}</span>
        </div>
        <h2><a href="/posts/${post.fileName}.html">${post.title}</a></h2>
        <p class="post-excerpt">${excerpt}</p>
        <div class="post-tags">${tagsHtml}</div>
      </article>
    `;
  }).join('');
  
  const data = {
    title: 'Blog',
    content: postsHtml,
    siteTitle: 'My Blog'
  };
  
  const html = renderTemplate(template, data);
  fs.writeFileSync(path.join(DIRS.build, 'blog.html'), html);
}

// 태그 페이지 생성
function generateTagPages() {
  Object.keys(tagsIndex).forEach(tag => {
    const posts = tagsIndex[tag];
    const template = readTemplate('blog');
    const tagSlug = toSlug(tag);
    
    const postsHtml = posts.map(post => {
      const excerpt = post.content.substring(0, 200).replace(/<[^>]*>/g, '') + '...';
      return `
        <article class="post-card">
          <div class="post-meta">
            <span class="post-date">${post.date}</span>
            <span class="post-category">${post.category}</span>
          </div>
          <h2><a href="/posts/${post.fileName}.html">${post.title}</a></h2>
          <p class="post-excerpt">${excerpt}</p>
        </article>
      `;
    }).join('');
    
    const data = {
      title: `Tag: ${tag}`,
      content: `<h1>Tag: ${tag}</h1>${postsHtml}`,
      siteTitle: 'My Blog'
    };
    
    const html = renderTemplate(template, data);
    fs.ensureDirSync(path.join(DIRS.build, 'tags'));
    fs.writeFileSync(path.join(DIRS.build, 'tags', `${tagSlug}.html`), html);
  });
}

// 카테고리 페이지 생성
function generateCategoryPages() {
  Object.keys(categoriesIndex).forEach(category => {
    const posts = categoriesIndex[category];
    const template = readTemplate('blog');
    const categorySlug = toSlug(category);
    
    const postsHtml = posts.map(post => {
      const excerpt = post.content.substring(0, 200).replace(/<[^>]*>/g, '') + '...';
      return `
        <article class="post-card">
          <div class="post-meta">
            <span class="post-date">${post.date}</span>
          </div>
          <h2><a href="/posts/${post.fileName}.html">${post.title}</a></h2>
          <p class="post-excerpt">${excerpt}</p>
        </article>
      `;
    }).join('');
    
    const data = {
      title: `Category: ${category}`,
      content: `<h1>Category: ${category}</h1>${postsHtml}`,
      siteTitle: 'My Blog'
    };
    
    const html = renderTemplate(template, data);
    fs.ensureDirSync(path.join(DIRS.build, 'categories'));
    fs.writeFileSync(path.join(DIRS.build, 'categories', `${categorySlug}.html`), html);
  });
}

// Home 페이지 생성
function generateHomePage() {
  const template = readTemplate('home');
  
  const recentPosts = allPosts.slice(0, 5).map(post => {
    const excerpt = post.content.substring(0, 150).replace(/<[^>]*>/g, '') + '...';
    return `
      <article class="post-preview">
        <h3><a href="/posts/${post.fileName}.html">${post.title}</a></h3>
        <span class="post-date">${post.date}</span>
        <p>${excerpt}</p>
      </article>
    `;
  }).join('');
  
  const data = {
    title: 'Home',
    recentPosts: recentPosts,
    siteTitle: 'My Blog'
  };
  
  const html = renderTemplate(template, data);
  fs.writeFileSync(path.join(DIRS.build, 'index.html'), html);
}

// About 페이지 생성
function generateAboutPage() {
  let aboutContent = '';
  const aboutPath = path.join(DIRS.pages, 'about.md');
  
  if (fs.existsSync(aboutPath)) {
    const { content } = matter(fs.readFileSync(aboutPath, 'utf-8'));
    aboutContent = marked(content);
  } else {
    aboutContent = '<p>About 페이지 내용을 작성해주세요.</p>';
  }
  
  const template = readTemplate('page');
  const data = {
    title: 'About',
    content: aboutContent,
    siteTitle: 'My Blog'
  };
  
  const html = renderTemplate(template, data);
  fs.writeFileSync(path.join(DIRS.build, 'about.html'), html);
}

// 정적 파일 복사
function copyStaticFiles() {
  if (fs.existsSync(DIRS.public)) {
    fs.copySync(DIRS.public, DIRS.build);
  }
}

// 메인 빌드 함수
async function build() {
  console.log('🚀 빌드를 시작합니다...');
  
  // 빌드 디렉토리 초기화
  fs.emptyDirSync(DIRS.build);
  
  // 포스트 로드
  loadPosts();
  console.log(`📝 ${allPosts.length}개의 포스트를 찾았습니다.`);
  
  // 페이지 생성
  generateHomePage();
  console.log('✅ Home 페이지 생성 완료');
  
  generateAboutPage();
  console.log('✅ About 페이지 생성 완료');
  
  generateBlogPage();
  console.log('✅ Blog 페이지 생성 완료');
  
  // 포스트 페이지 생성
  allPosts.forEach(post => generatePostPage(post));
  console.log(`✅ ${allPosts.length}개의 포스트 페이지 생성 완료`);
  
  // 태그 페이지 생성
  generateTagPages();
  console.log(`✅ ${Object.keys(tagsIndex).length}개의 태그 페이지 생성 완료`);
  
  // 카테고리 페이지 생성
  generateCategoryPages();
  console.log(`✅ ${Object.keys(categoriesIndex).length}개의 카테고리 페이지 생성 완료`);
  
  // 정적 파일 복사
  copyStaticFiles();
  console.log('✅ 정적 파일 복사 완료');
  
  console.log('🎉 빌드가 완료되었습니다!');
  console.log(`📦 결과물: ${DIRS.build}/`);
}

// 실행
build().catch(console.error);
