# Technical Specification: Instagram 웹게임 플랫폼

**문서 버전:** 1.0
**작성일:** 2026-01-25
**대상 독자:** 개발자, 시스템 아키텍트

---

## 목차
1. [시스템 아키텍처](#시스템-아키텍처)
2. [컴포넌트 명세](#컴포넌트-명세)
3. [API 통합](#api-통합)
4. [데이터 플로우](#데이터-플로우)
5. [보안 구현](#보안-구현)
6. [성능 최적화](#성능-최적화)
7. [에러 핸들링](#에러-핸들링)

---

## 시스템 아키텍처

### 전체 아키텍처 다이어그램

```
┌────────────────────────────────────────────────────────┐
│                    Client Browser                       │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Frontend Application (Static Files)             │  │
│  │                                                   │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐ │  │
│  │  │  Landing   │  │   Games    │  │   Admin    │ │  │
│  │  │   Page     │  │   Pages    │  │   Panel    │ │  │
│  │  └────────────┘  └────────────┘  └────────────┘ │  │
│  │         ↓              ↓                ↓        │  │
│  │  ┌─────────────────────────────────────────────┐ │  │
│  │  │     Shared Components & Utilities           │ │  │
│  │  │  - Common.js                                 │ │  │
│  │  │  - Game-common.css                          │ │  │
│  │  │  - Config Loader                            │ │  │
│  │  └─────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────┘  │
│                          ↓                              │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Browser APIs                                     │  │
│  │  - localStorage (Token Storage)                  │  │
│  │  - Web Crypto API (Encryption)                   │  │
│  │  - Canvas API (Image Compression)                │  │
│  │  - Fetch API (Network Requests)                  │  │
│  └──────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────┘
                          ↓
┌────────────────────────────────────────────────────────┐
│               GitHub Infrastructure                     │
│  ┌──────────────────────────────────────────────────┐  │
│  │  GitHub API (REST)                                │  │
│  │  - Contents API (File CRUD)                      │  │
│  │  - User API (Token Verification)                 │  │
│  │  - Actions API (Deployment Status)               │  │
│  └──────────────────────────────────────────────────┘  │
│                          ↓                              │
│  ┌──────────────────────────────────────────────────┐  │
│  │  GitHub Repository                                │  │
│  │  - /assets/media/backgrounds/*.{jpg,mp4}         │  │
│  │  - /config/media-config.json                     │  │
│  │  - All static files                              │  │
│  └──────────────────────────────────────────────────┘  │
│                          ↓                              │
│  ┌──────────────────────────────────────────────────┐  │
│  │  GitHub Actions                                   │  │
│  │  - Trigger: Push to main                         │  │
│  │  - Steps: Checkout → Build → Deploy              │  │
│  └──────────────────────────────────────────────────┘  │
│                          ↓                              │
│  ┌──────────────────────────────────────────────────┐  │
│  │  GitHub Pages                                     │  │
│  │  - Serves static files                           │  │
│  │  - HTTPS enforced                                │  │
│  │  - CDN distribution                              │  │
│  └──────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────┘
```

---

## 컴포넌트 명세

### 1. GitHub API Wrapper (`assets/js/github-api.js`)

**Purpose:** GitHub Contents API와 통신하는 중앙 클래스

**Class:** `GitHubAPI`

**Constructor:**
```javascript
constructor(token, owner, repo)
```

**Parameters:**
- `token` (string): GitHub Personal Access Token
- `owner` (string): Repository owner (GitHub username)
- `repo` (string): Repository name

**Methods:**

#### 1.1 `uploadFile(path, content, message)`

**Purpose:** 새 파일을 GitHub repository에 업로드

**Parameters:**
- `path` (string): 파일 경로 (repo root 기준), 예: `assets/media/backgrounds/sunset.jpg`
- `content` (string): 파일 내용 (base64 인코딩 필요)
- `message` (string): Commit 메시지

**Returns:** `Promise<Object>`

**Response:**
```javascript
{
  content: {
    name: "sunset.jpg",
    path: "assets/media/backgrounds/sunset.jpg",
    sha: "abc123...",
    size: 2048000,
    download_url: "https://raw.githubusercontent.com/..."
  },
  commit: {
    sha: "def456...",
    message: "Add background: sunset.jpg"
  }
}
```

**Error Handling:**
- `422 Unprocessable Entity`: 파일이 이미 존재 → `updateFile()` 사용 필요
- `403 Forbidden`: 권한 부족 또는 rate limit 초과
- `401 Unauthorized`: 잘못된 토큰

**Implementation:**
```javascript
async uploadFile(path, content, message) {
  try {
    const response = await fetch(
      `${this.baseURL}/repos/${this.owner}/${this.repo}/contents/${path}`,
      {
        method: 'PUT',
        headers: {
          'Authorization': `token ${this.token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/vnd.github.v3+json'
        },
        body: JSON.stringify({
          message,
          content: btoa(content), // Base64 encode
          branch: 'main'
        })
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`GitHub API Error: ${error.message}`);
    }

    return response.json();
  } catch (error) {
    console.error('Upload failed:', error);
    throw error;
  }
}
```

#### 1.2 `updateFile(path, content, message, sha)`

**Purpose:** 기존 파일 업데이트 (config.json 수정 시 사용)

**Parameters:**
- `sha` (string): 현재 파일의 SHA hash (충돌 방지용)

**Why SHA is required:**
GitHub API는 낙관적 잠금(Optimistic Locking)을 사용합니다. SHA가 일치하지 않으면 409 Conflict 에러를 반환하여, 동시 편집을 방지합니다.

#### 1.3 `deleteFile(path, message, sha)`

**Purpose:** 파일 삭제

**HTTP Method:** `DELETE`

#### 1.4 `getFile(path)`

**Purpose:** 파일 내용 가져오기

**Returns:**
```javascript
{
  name: "media-config.json",
  path: "config/media-config.json",
  sha: "xyz789...",
  size: 512,
  content: "eyJ2ZXJzaW9uIjoiMS4wIi...==", // Base64 encoded
  encoding: "base64"
}
```

**Decoding:**
```javascript
const file = await api.getFile('config/media-config.json');
const decoded = atob(file.content); // Base64 decode
const config = JSON.parse(decoded);
```

#### 1.5 `verifyToken()`

**Purpose:** PAT 유효성 검증

**Endpoint:** `GET /user`

**Returns:**
```javascript
{
  login: "username",
  id: 12345,
  name: "User Name",
  email: "user@example.com"
}
```

**Usage:**
```javascript
try {
  const user = await api.verifyToken();
  console.log(`Logged in as ${user.login}`);
} catch (error) {
  console.error('Invalid token');
}
```

---

### 2. Authentication Module (`assets/js/auth.js`)

**Purpose:** PAT 암호화 저장 및 관리

**Class:** `SecureStorage`

**Encryption Method:** AES-GCM (256-bit key)

**Why AES-GCM:**
- 인증된 암호화 (Authenticated Encryption)
- 무결성 검증 포함 (tampering 감지)
- 브라우저 네이티브 지원 (Web Crypto API)

#### 2.1 `encrypt(token)`

**Purpose:** PAT를 암호화하여 localStorage에 저장

**Algorithm:**
1. AES-GCM 256-bit key 생성
2. Random IV (Initialization Vector) 생성 (12 bytes)
3. Token을 UTF-8로 인코딩
4. AES-GCM으로 암호화
5. Key를 JWK 형식으로 export
6. Encrypted data, IV, Key를 localStorage에 저장

**Implementation:**
```javascript
async encrypt(token) {
  // 1. Generate key
  const key = await crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    true, // extractable
    ['encrypt', 'decrypt']
  );

  // 2. Generate IV
  const iv = crypto.getRandomValues(new Uint8Array(12));

  // 3. Encode token
  const encoder = new TextEncoder();
  const data = encoder.encode(token);

  // 4. Encrypt
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    data
  );

  // 5. Export key
  const exportedKey = await crypto.subtle.exportKey('jwk', key);

  // 6. Store
  localStorage.setItem('gh_token_encrypted',
    btoa(String.fromCharCode(...new Uint8Array(encrypted)))
  );
  localStorage.setItem('gh_token_iv',
    btoa(String.fromCharCode(...iv))
  );
  localStorage.setItem('gh_token_key', JSON.stringify(exportedKey));
  localStorage.setItem('gh_token_expiry',
    new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString()
  );

  return true;
}
```

#### 2.2 `decrypt()`

**Purpose:** localStorage에서 PAT 복호화

**Returns:** `Promise<string>` - Decrypted PAT

**Error Cases:**
- 토큰이 없음 → `null` 반환
- 만료됨 → `null` 반환 + localStorage clear
- 복호화 실패 → 에러 throw

#### 2.3 `isExpired()`

**Purpose:** 토큰 만료 여부 확인

**Implementation:**
```javascript
isExpired() {
  const expiry = localStorage.getItem('gh_token_expiry');
  if (!expiry) return true;
  return new Date(expiry) < new Date();
}
```

#### 2.4 `clear()`

**Purpose:** 모든 토큰 데이터 삭제 (로그아웃)

**Implementation:**
```javascript
clear() {
  localStorage.removeItem('gh_token_encrypted');
  localStorage.removeItem('gh_token_iv');
  localStorage.removeItem('gh_token_key');
  localStorage.removeItem('gh_token_expiry');
  localStorage.removeItem('gh_repo_owner');
  localStorage.removeItem('gh_repo_name');
}
```

---

### 3. Media Manager (`assets/js/media-manager.js`)

**Purpose:** 미디어 업로드, 삭제, 재정렬 로직

**Class:** `MediaManager`

**Dependencies:**
- `GitHubAPI` instance
- `media-config.json` schema

#### 3.1 `uploadMedia(file)`

**Purpose:** 이미지/동영상을 GitHub에 업로드하고 config 업데이트

**Parameters:**
- `file` (File): Browser File object

**Workflow:**
```
1. Validate file type (image/*, video/*)
2. Validate file size (< 25MB)
3. Compress image (if applicable)
   - Max dimensions: 1920x1080
   - Quality: 85%
   - Format: JPEG
4. Read file as base64
5. Generate unique filename (timestamp-based)
6. Upload to /assets/media/backgrounds/{filename}
7. Load current media-config.json
8. Add new entry to backgrounds array
9. Update media-config.json
10. Return success
```

**Implementation:**
```javascript
async uploadMedia(file) {
  // 1. Validate type
  if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
    throw new Error('Invalid file type. Only images and videos are allowed.');
  }

  // 2. Validate size
  const MAX_SIZE = 25 * 1024 * 1024; // 25MB
  if (file.size > MAX_SIZE) {
    throw new Error(`File too large. Max size is ${MAX_SIZE / 1024 / 1024}MB.`);
  }

  // 3. Compress if image
  let processedFile = file;
  if (file.type.startsWith('image/')) {
    processedFile = await this.compressImage(file);
  }

  // 4. Read as base64
  const base64Content = await this.readAsBase64(processedFile);

  // 5. Generate filename
  const timestamp = Date.now();
  const ext = processedFile.name.split('.').pop();
  const filename = `${timestamp}-${processedFile.name}`;
  const path = `assets/media/backgrounds/${filename}`;

  // 6. Upload file
  await this.api.uploadFile(
    path,
    base64Content,
    `Add background media: ${filename}`
  );

  // 7-9. Update config
  const configFile = await this.api.getFile('config/media-config.json');
  const config = JSON.parse(atob(configFile.content));

  config.backgrounds.push({
    id: `bg-${timestamp}`,
    filename: processedFile.name,
    type: file.type.startsWith('video') ? 'video' : 'image',
    path: path,
    uploadedAt: new Date().toISOString(),
    order: config.backgrounds.length + 1,
    active: true
  });

  config.lastUpdated = new Date().toISOString();

  const updatedConfigContent = JSON.stringify(config, null, 2);
  await this.api.updateFile(
    'config/media-config.json',
    updatedConfigContent,
    'Update media configuration',
    configFile.sha
  );

  return { success: true, path, id: `bg-${timestamp}` };
}
```

#### 3.2 `compressImage(file)`

**Purpose:** 클라이언트 사이드 이미지 압축

**Algorithm:**
1. FileReader로 이미지 읽기
2. Image 객체 생성
3. Canvas에 그리기 (리사이징 적용)
4. toBlob()으로 JPEG 변환 (quality: 0.85)
5. Blob을 File로 변환

**Max Dimensions:** 1920 x 1080
**Quality:** 85%
**Format:** JPEG (가장 보편적, 압축률 높음)

**Implementation:**
```javascript
async compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();

      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        // Calculate dimensions
        let width = img.width;
        let height = img.height;
        const MAX_WIDTH = 1920;
        const MAX_HEIGHT = 1080;

        if (width > MAX_WIDTH || height > MAX_HEIGHT) {
          const ratio = Math.min(MAX_WIDTH / width, MAX_HEIGHT / height);
          width = Math.floor(width * ratio);
          height = Math.floor(height * ratio);
        }

        canvas.width = width;
        canvas.height = height;

        // Draw image
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to blob
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Canvas to Blob conversion failed'));
              return;
            }
            resolve(new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now()
            }));
          },
          'image/jpeg',
          0.85 // Quality
        );
      };

      img.onerror = () => reject(new Error('Image load failed'));
      img.src = e.target.result;
    };

    reader.onerror = () => reject(new Error('FileReader failed'));
    reader.readAsDataURL(file);
  });
}
```

**Expected Compression:**
- 5MB PNG → ~1.5MB JPEG
- 3840x2160 (4K) → 1920x1080 (FHD)
- 압축률: 약 60-70%

#### 3.3 `deleteMedia(id)`

**Purpose:** 미디어 파일 및 config 항목 삭제

**Workflow:**
```
1. Load media-config.json
2. Find media by ID
3. Delete file from /assets/media/backgrounds/
4. Remove entry from config
5. Update config.json
```

#### 3.4 `reorderMedia(newOrder)`

**Purpose:** 미디어 표시 순서 변경

**Parameters:**
- `newOrder` (Array<string>): 새로운 순서의 ID 배열

**Example:**
```javascript
// Before: ['bg-1', 'bg-2', 'bg-3']
// After:  ['bg-3', 'bg-1', 'bg-2']
await mediaManager.reorderMedia(['bg-3', 'bg-1', 'bg-2']);
```

---

### 4. Config Loader (`assets/js/common.js`)

**Purpose:** media-config.json을 로드하고 캐싱

**Function:** `loadMediaConfig()`

**Caching Strategy:**
- sessionStorage에 1시간 캐싱
- 캐시 히트 시 네트워크 요청 생략

**Implementation:**
```javascript
async function loadMediaConfig() {
  const CACHE_KEY = 'media_config_cache';
  const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

  // Check cache
  const cached = sessionStorage.getItem(CACHE_KEY);
  if (cached) {
    const { data, timestamp } = JSON.parse(cached);
    if (Date.now() - timestamp < CACHE_DURATION) {
      return data;
    }
  }

  // Fetch from server
  try {
    const response = await fetch('/config/media-config.json');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const config = await response.json();

    // Validate schema (basic)
    if (!config.version || !config.backgrounds) {
      throw new Error('Invalid config schema');
    }

    // Cache
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({
      data: config,
      timestamp: Date.now()
    }));

    return config;
  } catch (error) {
    console.error('Failed to load media config:', error);

    // Fallback to cached data (even if expired)
    if (cached) {
      const { data } = JSON.parse(cached);
      return data;
    }

    throw error;
  }
}
```

**Usage in Games:**
```javascript
// territory-game.js
async function initGame() {
  const config = await loadMediaConfig();
  const backgrounds = config.backgrounds
    .filter(bg => bg.active)
    .sort((a, b) => a.order - b.order)
    .map(bg => bg.path);

  console.log('Loaded backgrounds:', backgrounds);
  // Use backgrounds in game...
}
```

---

## API 통합

### GitHub API Rate Limits

**Authenticated Requests:** 5,000 requests/hour
**Unauthenticated Requests:** 60 requests/hour

**Rate Limit Headers:**
```
X-RateLimit-Limit: 5000
X-RateLimit-Remaining: 4999
X-RateLimit-Reset: 1372700873 (Unix timestamp)
```

**Rate Limit Handling:**
```javascript
async function handleRateLimitedRequest(makeRequest) {
  try {
    const response = await makeRequest();

    const remaining = response.headers.get('X-RateLimit-Remaining');
    if (remaining && parseInt(remaining) < 100) {
      console.warn(`Low rate limit: ${remaining} requests remaining`);
    }

    return response;
  } catch (error) {
    if (error.status === 403 && error.message.includes('rate limit')) {
      const resetTime = error.headers.get('X-RateLimit-Reset');
      const waitSeconds = resetTime - Math.floor(Date.now() / 1000);

      throw new Error(`Rate limit exceeded. Resets in ${waitSeconds} seconds.`);
    }
    throw error;
  }
}
```

---

## 데이터 플로우

### 미디어 업로드 플로우

```
[Admin Panel UI]
      ↓
  File selected (drag & drop or picker)
      ↓
[MediaManager.uploadMedia(file)]
      ↓
  1. Validate type & size
      ↓
  2. Compress image (Canvas API)
      ↓
  3. Read as base64 (FileReader)
      ↓
[GitHubAPI.uploadFile(path, content, message)]
      ↓
  HTTP PUT /repos/{owner}/{repo}/contents/{path}
      ↓
[GitHub API Response]
  { content: {...}, commit: {...} }
      ↓
[MediaManager] Update config.json
      ↓
  1. GET /config/media-config.json
  2. Parse JSON
  3. Add new background entry
  4. Increment lastUpdated
      ↓
[GitHubAPI.updateFile(..., sha)]
      ↓
  HTTP PUT /config/media-config.json
      ↓
[GitHub Commit Pushed]
      ↓
[GitHub Actions Triggered]
      ↓
  Workflow runs (checkout, build, deploy)
      ↓
[GitHub Pages Updated]
      ↓
[Admin Panel] Show "Deployment Success"
```

### 게임 배경 로딩 플로우

```
[Game Page Loads]
      ↓
[loadMediaConfig()]
      ↓
  Check sessionStorage cache
      ↓
  Cache hit?
    Yes → Return cached config
    No → Fetch /config/media-config.json
      ↓
[Parse Backgrounds]
  - Filter active:true
  - Sort by order
  - Map to paths
      ↓
[Preload Images/Videos]
  - Create Image/Video elements
  - Set src to path
  - Wait for load event
      ↓
[Game Initialized]
  - Backgrounds ready
  - Display in game loop
```

---

## 보안 구현

### 1. Token Storage Security

**Problem:** localStorage는 plaintext 저장 → XSS 취약

**Solution:** Web Crypto API로 암호화

**Key Points:**
- AES-GCM 256-bit (NIST 권장)
- Random IV per encryption
- Key는 localStorage에 JWK 형식 저장 (이것도 암호화하려면 passphrase 필요 → UX 저하)
- **Trade-off:** 완벽한 보안은 백엔드 필요. 정적 사이트에서는 이정도가 최선.

**XSS Mitigation:**
- Content Security Policy (CSP) 헤더
- Input sanitization (사용자 입력은 PAT만 → validation 철저)
- No eval(), innerHTML with user data

### 2. HTTPS Enforcement

**GitHub Pages:** 기본적으로 HTTPS 강제
- http:// 접속 시 자동 https:// 리다이렉트
- HSTS (HTTP Strict Transport Security) 헤더

### 3. Token Expiration

**90일 자동 만료:**
- PAT 생성 시 expiration 설정
- localStorage에 expiry timestamp 저장
- 매 세션 시작 시 `isExpired()` 체크
- 만료 시 재인증 프롬프트

### 4. Admin URL Obfuscation

**Problem:** /admin/ URL이 노출되면 무차별 대입 공격 가능

**Solution:**
- URL을 `/admin-{random_string}/`으로 변경
- 예: `/admin-a8f3e2c1/`
- Public 링크 없음 (랜딩 페이지에 링크 X)
- 관리자만 URL 알고 있음

**Additional (Optional):**
- Basic Auth (GitHub Pages에서는 불가능)
- IP whitelist (GitHub Pages에서는 불가능)

---

## 성능 최적화

### 1. Image Optimization

**Lazy Loading:**
```html
<img src="thumbnail.jpg" loading="lazy" alt="Game thumbnail">
```

**WebP Format with Fallback:**
```html
<picture>
  <source srcset="image.webp" type="image/webp">
  <img src="image.jpg" alt="Fallback">
</picture>
```

**Responsive Images:**
```html
<img
  src="image-800w.jpg"
  srcset="image-400w.jpg 400w, image-800w.jpg 800w, image-1200w.jpg 1200w"
  sizes="(max-width: 600px) 400px, (max-width: 900px) 800px, 1200px"
  alt="Responsive image"
>
```

### 2. CSS Optimization

**Critical CSS Inlining:**
```html
<style>
  /* Above-the-fold styles */
  body { margin: 0; font-family: 'Outfit', sans-serif; }
  .hero { min-height: 100vh; background: linear-gradient(...); }
</style>
<link rel="stylesheet" href="assets/css/landing.css">
```

**Minification:**
```css
/* Original */
body {
  margin: 0;
  padding: 0;
  font-family: 'Outfit', sans-serif;
}

/* Minified */
body{margin:0;padding:0;font-family:'Outfit',sans-serif}
```

**Savings:** ~30-40% reduction

### 3. JavaScript Optimization

**Defer Non-Critical Scripts:**
```html
<script src="common.js" defer></script>
<script src="game.js" defer></script>
```

**Module Bundling (Optional):**
- Webpack or Rollup으로 번들링
- Tree shaking으로 미사용 코드 제거
- 하지만 빌드 스텝 추가 → GitHub Actions 필요

**Trade-off:** 단순성 vs 성능
- 현재: 개별 파일 (빌드 불필요)
- 대안: 번들링 (더 빠름, 복잡함)

### 4. Caching Strategy

**sessionStorage for Config:**
- 1시간 캐싱
- 네트워크 요청 90% 감소

**Service Worker (Optional):**
```javascript
// sw.js
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});
```

**Benefits:**
- Offline support
- Faster repeat visits

**Complexity:** Medium (등록, 버전 관리 필요)

---

## 에러 핸들링

### Error Taxonomy

| Error Code | Category | User Message | Action |
|------------|----------|--------------|--------|
| 401 | Authentication | "Invalid token. Please check your PAT." | Logout, re-enter token |
| 403 | Authorization | "Permission denied or rate limit exceeded." | Wait or check permissions |
| 404 | Not Found | "File not found. Please refresh." | Reload page |
| 409 | Conflict | "File was modified. Please try again." | Retry with latest SHA |
| 422 | Validation | "Invalid request. Check file format." | Show details |
| 500 | Server Error | "GitHub is unavailable. Please try later." | Retry after delay |

### Global Error Handler

```javascript
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);

  // Show user-friendly message
  showToast('An error occurred. Please try again.', 'error');

  // Optional: Send to error tracking (Sentry)
  if (window.Sentry) {
    Sentry.captureException(event.reason);
  }
});
```

### API Error Wrapper

```javascript
async function safeAPICall(apiMethod, ...args) {
  try {
    return await apiMethod(...args);
  } catch (error) {
    if (error.status === 403) {
      // Rate limit or permissions
      const resetTime = error.headers?.get('X-RateLimit-Reset');
      if (resetTime) {
        throw new Error(`Rate limit exceeded. Try again after ${new Date(resetTime * 1000).toLocaleTimeString()}`);
      }
    }

    if (error.status === 401) {
      // Invalid token
      localStorage.removeItem('gh_token_encrypted');
      window.location.href = '/admin/?login';
      throw new Error('Session expired. Please log in again.');
    }

    // Generic error
    throw new Error(`API Error (${error.status}): ${error.message}`);
  }
}
```

### User Feedback

**Toast Notifications:**
```javascript
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('fade-out');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}
```

**CSS:**
```css
.toast {
  position: fixed;
  bottom: 20px;
  right: 20px;
  padding: 16px 24px;
  border-radius: 8px;
  color: white;
  font-weight: 500;
  animation: slide-in 0.3s ease;
}

.toast-success { background: #10b981; }
.toast-error { background: #ef4444; }
.toast-info { background: #3b82f6; }

.fade-out { opacity: 0; transition: opacity 0.3s; }

@keyframes slide-in {
  from { transform: translateX(100%); }
  to { transform: translateX(0); }
}
```

---

## Deployment Workflow

### GitHub Actions Workflow Breakdown

**.github/workflows/deploy.yml:**

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Pages
        uses: actions/configure-pages@v4

      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: '.'

      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

**Step Breakdown:**

1. **Checkout:** Git clone repository
2. **Setup Pages:** Configure GitHub Pages settings
3. **Upload artifact:** Zip entire directory
4. **Deploy:** Push to GitHub Pages CDN

**Duration:** ~1-2분

### Deployment Monitoring

**Admin Panel Implementation:**

```javascript
async function checkDeploymentStatus() {
  const api = new GitHubAPI(token, owner, repo);

  try {
    const runs = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/actions/runs?per_page=1`,
      {
        headers: { 'Authorization': `token ${token}` }
      }
    ).then(r => r.json());

    const latestRun = runs.workflow_runs[0];

    return {
      status: latestRun.status, // queued, in_progress, completed
      conclusion: latestRun.conclusion, // success, failure, cancelled
      created_at: latestRun.created_at,
      html_url: latestRun.html_url
    };
  } catch (error) {
    console.error('Failed to check deployment:', error);
    return { status: 'unknown' };
  }
}
```

**Polling Strategy:**
```javascript
let pollInterval = null;

function startDeploymentPolling() {
  pollInterval = setInterval(async () => {
    const status = await checkDeploymentStatus();

    if (status.status === 'completed') {
      clearInterval(pollInterval);

      if (status.conclusion === 'success') {
        showToast('Deployment successful!', 'success');
      } else {
        showToast('Deployment failed. Check logs.', 'error');
      }
    } else {
      updateDeploymentUI(status);
    }
  }, 10000); // Poll every 10 seconds
}
```

---

## Browser Compatibility

### Minimum Requirements

| Feature | Requirement | Fallback |
|---------|-------------|----------|
| Fetch API | Chrome 42+, Safari 10.1+ | Polyfill (fetch polyfill) |
| Web Crypto API | Chrome 37+, Safari 11+ | No fallback (critical) |
| Canvas API | Universal | N/A |
| localStorage | Universal | N/A |
| CSS Grid | Chrome 57+, Safari 10.1+ | Flexbox fallback |
| ES6 (async/await) | Chrome 55+, Safari 10.1+ | Babel transpile |

### Progressive Enhancement

**Example: WebP Support Detection**
```javascript
function supportsWebP() {
  const canvas = document.createElement('canvas');
  return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
}

if (supportsWebP()) {
  document.documentElement.classList.add('webp');
} else {
  document.documentElement.classList.add('no-webp');
}
```

**CSS:**
```css
.webp .hero { background-image: url('hero.webp'); }
.no-webp .hero { background-image: url('hero.jpg'); }
```

---

## Monitoring & Observability

### Performance Monitoring (Optional)

**Web Vitals:**
```javascript
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

function sendToAnalytics({ name, value, id }) {
  // Send to Google Analytics, Plausible, or custom endpoint
  gtag('event', name, {
    value: Math.round(value),
    event_label: id,
    non_interaction: true
  });
}

getCLS(sendToAnalytics);
getFID(sendToAnalytics);
getFCP(sendToAnalytics);
getLCP(sendToAnalytics);
getTTFB(sendToAnalytics);
```

### Error Tracking (Optional)

**Sentry Integration:**
```javascript
Sentry.init({
  dsn: 'https://xxx@sentry.io/xxx',
  environment: 'production',
  tracesSampleRate: 0.1 // 10% of transactions
});
```

**Cost:** Free tier (5,000 events/month)

---

## Appendix: Code Snippets

### A. Full GitHubAPI Class

```javascript
class GitHubAPI {
  constructor(token, owner, repo) {
    this.token = token;
    this.owner = owner;
    this.repo = repo;
    this.baseURL = 'https://api.github.com';
  }

  async request(endpoint, options = {}) {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `token ${this.token}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json',
        ...options.headers
      }
    });

    if (!response.ok) {
      const error = await response.json();
      const err = new Error(error.message || `HTTP ${response.status}`);
      err.status = response.status;
      err.headers = response.headers;
      throw err;
    }

    return response.json();
  }

  async uploadFile(path, content, message) {
    return this.request(`/repos/${this.owner}/${this.repo}/contents/${path}`, {
      method: 'PUT',
      body: JSON.stringify({
        message,
        content: btoa(content),
        branch: 'main'
      })
    });
  }

  async updateFile(path, content, message, sha) {
    return this.request(`/repos/${this.owner}/${this.repo}/contents/${path}`, {
      method: 'PUT',
      body: JSON.stringify({
        message,
        content: btoa(content),
        sha,
        branch: 'main'
      })
    });
  }

  async deleteFile(path, message, sha) {
    return this.request(`/repos/${this.owner}/${this.repo}/contents/${path}`, {
      method: 'DELETE',
      body: JSON.stringify({
        message,
        sha,
        branch: 'main'
      })
    });
  }

  async getFile(path) {
    return this.request(`/repos/${this.owner}/${this.repo}/contents/${path}`);
  }

  async verifyToken() {
    return this.request('/user');
  }

  async getDeploymentStatus() {
    return this.request(`/repos/${this.owner}/${this.repo}/actions/runs?per_page=1`);
  }
}
```

### B. Full SecureStorage Class

```javascript
class SecureStorage {
  async encrypt(token) {
    const key = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt']
    );

    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encoder = new TextEncoder();
    const data = encoder.encode(token);

    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      data
    );

    const exportedKey = await crypto.subtle.exportKey('jwk', key);

    localStorage.setItem('gh_token_encrypted', btoa(String.fromCharCode(...new Uint8Array(encrypted))));
    localStorage.setItem('gh_token_iv', btoa(String.fromCharCode(...iv)));
    localStorage.setItem('gh_token_key', JSON.stringify(exportedKey));
    localStorage.setItem('gh_token_expiry', new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString());

    return true;
  }

  async decrypt() {
    const encryptedData = localStorage.getItem('gh_token_encrypted');
    const iv = localStorage.getItem('gh_token_iv');
    const keyData = localStorage.getItem('gh_token_key');

    if (!encryptedData || !iv || !keyData) return null;

    if (this.isExpired()) {
      this.clear();
      return null;
    }

    try {
      const key = await crypto.subtle.importKey(
        'jwk',
        JSON.parse(keyData),
        { name: 'AES-GCM', length: 256 },
        true,
        ['decrypt']
      );

      const encrypted = Uint8Array.from(atob(encryptedData), c => c.charCodeAt(0));
      const ivArray = Uint8Array.from(atob(iv), c => c.charCodeAt(0));

      const decrypted = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: ivArray },
        key,
        encrypted
      );

      const decoder = new TextDecoder();
      return decoder.decode(decrypted);
    } catch (error) {
      console.error('Decryption failed:', error);
      this.clear();
      return null;
    }
  }

  isExpired() {
    const expiry = localStorage.getItem('gh_token_expiry');
    if (!expiry) return true;
    return new Date(expiry) < new Date();
  }

  clear() {
    localStorage.removeItem('gh_token_encrypted');
    localStorage.removeItem('gh_token_iv');
    localStorage.removeItem('gh_token_key');
    localStorage.removeItem('gh_token_expiry');
  }
}
```

---

**Document Version:** 1.0
**Last Updated:** 2026-01-25
**Maintained By:** Development Team
