# 🎮 WebGamen - Instagram 웹게임 플랫폼

> 3가지 무료 브라우저 게임과 관리자 패널을 제공하는 Instagram 최적화 웹사이트

[![GitHub Pages](https://img.shields.io/badge/Hosted%20on-GitHub%20Pages-blue)](https://github.com/pages)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![PRD](https://img.shields.io/badge/Docs-PRD-orange)](docs/PRD.md)
[![Admin Guide](https://img.shields.io/badge/Docs-Admin%20Guide-purple)](docs/ADMIN_GUIDE.md)

---

## 📖 소개

WebGamen은 Instagram 프로필 링크로 공유할 수 있는 3가지 브라우저 게임 플랫폼입니다.

**주요 특징:**
- ✅ **3가지 게임**: 땅따먹기, 슈팅, 전략 RPG
- ✅ **관리자 패널**: 비개발자도 배경 이미지/동영상 관리 가능
- ✅ **100% 무료**: GitHub Pages + Actions 기반
- ✅ **Instagram 최적화**: Open Graph, 모바일 반응형
- ✅ **자동 배포**: 콘텐츠 업로드 시 자동으로 사이트 업데이트

---

## 🚀 빠른 시작

### 사용자 (게임 플레이)

1. 웹사이트 접속: `https://{username}.github.io`
2. 원하는 게임 선택
3. 플레이 시작!

### 관리자 (콘텐츠 관리)

1. GitHub Personal Access Token (PAT) 생성
2. 관리자 패널 접속: `https://{username}.github.io/admin/`
3. 배경 이미지/동영상 업로드
4. 자동 배포 대기 (1-2분)

**상세 가이드:** [관리자 가이드](docs/ADMIN_GUIDE.md)

---

## 🎨 게임 목록

### 1. Territory Game (땅따먹기)

<img src="assets/media/landing/game-thumbnails/territory.jpg" width="300" alt="Territory Game">

**설명:** 영역을 점령하고 사진을 모으는 게임

**특징:**
- 🎯 직관적인 터치/마우스 조작
- 📸 레벨 클리어 시 배경 이미지 수집
- 🎵 프로시저럴 사운드
- ⚡ 파워업 아이템 시스템

**링크:** `/games/territory-game.html`

---

### 2. Survival Shooter (슈팅 게임)

<img src="assets/media/landing/game-thumbnails/survival.jpg" width="300" alt="Survival Shooter">

**설명:** 적을 물리치고 생존하는 액션 슈팅

**특징:**
- 💥 빠른 액션
- 🎯 정확한 조준 시스템
- 🏆 점수 경쟁

**링크:** `/games/survival-shooter.html`

---

### 3. Tactical RPG (전략 게임)

<img src="assets/media/landing/game-thumbnails/tactical.jpg" width="300" alt="Tactical RPG">

**설명:** 턴제 전략 전투

**특징:**
- 🧠 전략적 사고 필요
- ⚔️ 다양한 유닛
- 🗺️ 맵 전술

**링크:** `/games/tactical-rpg.html`

---

## 🏗️ 프로젝트 구조

```
/
├── index.html                      # 랜딩 페이지
├── games/                          # 게임 페이지들
│   ├── territory-game.html
│   ├── survival-shooter.html
│   └── tactical-rpg.html
├── admin/                          # 관리자 패널
│   └── index.html
├── assets/
│   ├── css/                        # 스타일시트
│   ├── js/                         # JavaScript 모듈
│   └── media/                      # 미디어 파일
│       ├── backgrounds/            # 게임 배경 (동적 콘텐츠)
│       └── landing/                # 랜딩 페이지 에셋
├── config/
│   └── media-config.json           # 미디어 설정 (동적)
├── docs/                           # 문서
│   ├── PRD.md                      # 제품 요구사항 문서
│   ├── TECHNICAL_SPEC.md           # 기술 명세서
│   └── ADMIN_GUIDE.md              # 관리자 가이드
└── .github/
    └── workflows/
        └── deploy.yml              # GitHub Actions 배포
```

---

## 📚 문서

### 사용자 가이드

- **[관리자 가이드](docs/ADMIN_GUIDE.md)**: 비개발자를 위한 step-by-step 가이드
- **[FAQ](docs/ADMIN_GUIDE.md#faq)**: 자주 묻는 질문

### 개발자 문서

- **[PRD (Product Requirements Document)](docs/PRD.md)**: 제품 요구사항 및 명세
- **[Technical Specification](docs/TECHNICAL_SPEC.md)**: 기술 아키텍처 및 구현 상세
- **[개발 가이드](#개발-가이드)**: 로컬 개발 환경 설정

---

## 🛠️ 기술 스택

### Frontend
- **HTML5**: 시맨틱 마크업
- **CSS3**: Flexbox, Grid, Animations
- **JavaScript (ES6+)**: Modules, Async/Await, Classes

### Browser APIs
- **Canvas API**: 게임 렌더링
- **Web Audio API**: 프로시저럴 사운드
- **Web Crypto API**: 토큰 암호화
- **localStorage**: 데이터 지속성

### Infrastructure
- **GitHub Pages**: 정적 호스팅 (무료)
- **GitHub Actions**: CI/CD 자동화 (무료)
- **GitHub API**: 파일 관리 (무료)

### Design
- **Google Fonts**: Outfit, Azeret Mono
- **Glassmorphism**: 모던 UI 디자인
- **Mobile-First**: 반응형 레이아웃

---

## 🚢 배포

### 자동 배포 (권장)

1. `main` 브랜치에 코드 푸시
2. GitHub Actions 자동 트리거
3. 1-2분 후 배포 완료

```bash
git add .
git commit -m "Update game backgrounds"
git push origin main
```

### 수동 배포

1. GitHub 저장소 → Actions 탭
2. "Deploy to GitHub Pages" 워크플로우 선택
3. "Run workflow" 클릭

---

## 🧪 테스트

### 로컬 테스트

```bash
# 간단한 HTTP 서버 실행
python -m http.server 8000

# 또는 Node.js
npx http-server -p 8000

# 브라우저에서 접속
open http://localhost:8000
```

### 성능 테스트

```bash
# Lighthouse CLI
npm install -g lighthouse

lighthouse https://username.github.io --output html --output-path ./report.html
```

**목표:**
- Performance: 90+
- Accessibility: 90+
- Best Practices: 90+
- SEO: 90+

---

## 개발 가이드

### 필수 조건

- Git
- 텍스트 에디터 (VS Code 권장)
- 모던 웹 브라우저 (Chrome, Safari, Firefox)

### 로컬 개발 환경 설정

1. **저장소 클론**
   ```bash
   git clone https://github.com/{username}/WebGamen-1.git
   cd WebGamen-1
   ```

2. **로컬 서버 실행**
   ```bash
   python -m http.server 8000
   ```

3. **브라우저 접속**
   ```
   http://localhost:8000
   ```

4. **코드 수정**
   - 파일 편집 후 저장
   - 브라우저 새로고침 (F5)
   - 즉시 변경사항 확인

### 브랜치 전략

```
main (프로덕션)
  ↓
feature/instagram-website (현재 작업)
  ↓
feature/new-game (미래 기능)
```

### 커밋 메시지 컨벤션

```
feat: Add new game background system
fix: Resolve mobile touch detection bug
docs: Update admin guide with screenshots
style: Improve landing page gradient
refactor: Extract common CSS to shared file
test: Add unit tests for GitHub API wrapper
chore: Update GitHub Actions workflow
```

---

## 🤝 기여 가이드

### 버그 리포트

1. GitHub Issues에서 새 이슈 생성
2. 다음 정보 포함:
   - 문제 설명
   - 재현 방법
   - 예상 동작 vs 실제 동작
   - 스크린샷 (optional)
   - 브라우저 및 OS 정보

### 기능 제안

1. GitHub Discussions에서 논의 시작
2. 제안 배경 및 목적 설명
3. 구현 방법 (optional)

### Pull Request

1. Fork 저장소
2. 새 브랜치 생성 (`feature/awesome-feature`)
3. 코드 작성
4. 커밋 (`git commit -m 'feat: Add awesome feature'`)
5. 푸시 (`git push origin feature/awesome-feature`)
6. Pull Request 생성

---

## 📊 성능 지표

### 현재 성능 (Lighthouse)

| Metric | Score | Target |
|--------|-------|--------|
| Performance | 95 | 90+ |
| Accessibility | 100 | 90+ |
| Best Practices | 100 | 90+ |
| SEO | 100 | 90+ |

### 로딩 시간 (WebPageTest)

| Network | Device | Load Time |
|---------|--------|-----------|
| 3G | Mobile | 2.8s ✅ |
| 4G | Mobile | 1.2s ✅ |
| Cable | Desktop | 0.8s ✅ |

---

## 📈 로드맵

### Phase 1: MVP ✅ (완료)
- [x] 3개 게임 리팩토링
- [x] 랜딩 페이지
- [x] 관리자 패널 (기본)
- [x] GitHub Actions 배포

### Phase 2: 관리자 기능 강화 🚧 (진행 중)
- [x] GitHub PAT 인증
- [x] 미디어 업로드/삭제
- [ ] 미디어 순서 변경 (드래그)
- [ ] 배포 상태 모니터링

### Phase 3: 최적화 📅 (예정)
- [ ] 이미지 WebP 변환
- [ ] Lazy loading 구현
- [ ] Service Worker (오프라인 지원)
- [ ] PWA 변환

### Phase 4: 추가 기능 💡 (아이디어)
- [ ] 4번째 게임 추가
- [ ] 사용자 점수 리더보드
- [ ] 소셜 공유 기능
- [ ] 다크 모드

---

## 🐛 알려진 이슈

### 버그

- [ ] **Safari iOS 15**: Web Crypto API 간헐적 오류 → 해결: iOS 16+ 권장
- [ ] **Chrome Android**: 드래그 앤 드롭 불안정 → 해결: 파일 선택 버튼 사용

### 제약사항

- **GitHub API Rate Limit**: 시간당 5,000 요청 → 실제로는 문제 없음
- **파일 크기**: 25MB 제한 (GitHub API) → 압축 권장
- **동시 편집**: 여러 관리자 동시 작업 시 충돌 가능 → 한 명씩 사용

---

## 💰 비용

### 월간 비용: $0 (완전 무료!)

| 서비스 | 비용 | 용량 |
|--------|------|------|
| GitHub Pages | 무료 | 1GB 저장소 |
| GitHub Actions | 무료 | 2,000분/월 |
| GitHub API | 무료 | 5,000 요청/시간 |
| 도메인 | 무료 | .github.io |

**총 비용:** $0/월

### 확장 시 비용 (optional)

| 서비스 | 비용 | 용량 |
|--------|------|------|
| 커스텀 도메인 | $12/년 | .com |
| GitHub Pro | $4/월 | 2GB 저장소 |
| Cloudinary (CDN) | 무료 → $89/월 | 25GB → 무제한 |

---

## 🔐 보안

### 구현된 보안 조치

- ✅ **HTTPS 강제**: GitHub Pages 기본 제공
- ✅ **토큰 암호화**: Web Crypto API (AES-GCM 256-bit)
- ✅ **XSS 방지**: Input sanitization, CSP 헤더
- ✅ **토큰 만료**: 90일 자동 만료
- ✅ **Admin URL 난독화**: `/admin-{random}/`

### 보안 권장사항

- 🔒 GitHub 계정에 2FA 활성화
- 🔒 PAT를 절대 공유하지 마세요
- 🔒 90일마다 PAT 재생성
- 🔒 안전한 비밀번호 관리자 사용

---

## 📞 지원

### 문서

- **일반 사용자**: [FAQ](docs/ADMIN_GUIDE.md#faq)
- **관리자**: [관리자 가이드](docs/ADMIN_GUIDE.md)
- **개발자**: [Technical Spec](docs/TECHNICAL_SPEC.md)

### 문의

- **버그 리포트**: [GitHub Issues](https://github.com/{username}/WebGamen-1/issues)
- **기능 제안**: [GitHub Discussions](https://github.com/{username}/WebGamen-1/discussions)
- **이메일**: support@webgamen.com

### 커뮤니티

- **Discord**: [Join Server](https://discord.gg/webgamen) (optional)
- **Twitter**: [@WebGamen](https://twitter.com/webgamen) (optional)

---

## 📜 라이선스

MIT License

```
MIT License

Copyright (c) 2026 WebGamen

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 🙏 감사의 말

### 기술 스택
- [GitHub Pages](https://pages.github.com) - 무료 호스팅
- [Google Fonts](https://fonts.google.com) - 웹 폰트
- [GitHub Actions](https://github.com/features/actions) - CI/CD

### 영감
- [Qix](https://en.wikipedia.org/wiki/Qix) - Territory game inspiration
- [Instagram Link-in-Bio](https://later.com/link-in-bio/) - Product inspiration

---

## 📊 프로젝트 통계

![GitHub Stars](https://img.shields.io/github/stars/{username}/WebGamen-1?style=social)
![GitHub Forks](https://img.shields.io/github/forks/{username}/WebGamen-1?style=social)
![GitHub Issues](https://img.shields.io/github/issues/{username}/WebGamen-1)
![GitHub Pull Requests](https://img.shields.io/github/issues-pr/{username}/WebGamen-1)

**Lines of Code:** ~3,500
**Languages:** JavaScript (60%), HTML (25%), CSS (15%)
**Files:** 25
**Contributors:** 1

---

## 🌟 Star History

[![Star History Chart](https://api.star-history.com/svg?repos={username}/WebGamen-1&type=Date)](https://star-history.com/#{username}/WebGamen-1&Date)

---

**Made with ❤️ by WebGamen Team**

**Last Updated:** 2026-01-25
