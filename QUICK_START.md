# Quick Start - 미디어 관리 시스템

## 🎉 구현 완료!

땅따먹기 게임에 미디어 업로드/삭제 시스템이 추가되었습니다. 이제 관리자 패널에서 배경 이미지와 동영상을 쉽게 관리할 수 있습니다.

---

## 📁 생성된 파일

### 핵심 파일
```
config/
└── media-config.json              # 미디어 설정 (자동 관리)

assets/
├── js/
│   ├── github-api.js              # GitHub API 통합
│   └── media-manager.js           # 미디어 업로드/삭제 로직
└── media/
    └── backgrounds/               # 업로드된 미디어 저장 위치

admin/
└── index.html                     # 관리자 패널 (업로드/삭제 UI)
```

### 수정된 파일
```
territory-game.html                # media-config.json 로딩 추가
```

### 문서
```
TESTING_GUIDE.md                   # 테스트 방법
IMPLEMENTATION_SUMMARY.md          # 구현 상세
QUICK_START.md                     # 이 파일
docs/PRD.md                        # 업데이트됨 (v2.0)
```

---

## 🚀 바로 시작하기

### 1단계: GitHub PAT 생성 (1회만)

1. https://github.com/settings/tokens 접속
2. "Generate new token (classic)" 클릭
3. 설정:
   - **Note**: WebGamen Admin
   - **Expiration**: 90 days
   - **Scopes**: ✅ **repo** 체크 (필수!)
4. "Generate token" 클릭
5. **토큰 복사** (한 번만 표시됨!)

### 2단계: 로컬 서버 실행

```bash
# 프로젝트 폴더로 이동
cd /Users/hyungdonglee/Downloads/WorkFolder/VibeCoding/WebGamen-1

# Python 서버 실행
python -m http.server 8000

# 또는 Node.js
npx http-server -p 8000
```

### 3단계: 관리자 패널 접속

브라우저에서 열기:
```
http://localhost:8000/admin/
```

### 4단계: 로그인

1. **Personal Access Token**: [복사한 PAT 붙여넣기]
2. **Repository Owner**: hyungdonglee
3. **Repository Name**: WebGamen-1
4. **"Login"** 클릭

✅ 성공하면 미디어 관리 화면으로 이동

### 5단계: 미디어 업로드

1. 파일을 드래그 앤 드롭 또는 클릭해서 선택
2. 진행률 확인 (10초~1분)
3. 성공 메시지 확인
4. 미디어 그리드에서 업로드된 파일 확인

### 6단계: 게임에서 확인

```
http://localhost:8000/territory-game.html
```

게임 시작 → 70% 영역 점령 → 업로드한 배경이 나타남!

---

## 💡 주요 기능

### 관리자 패널 (admin/index.html)

**업로드**
- 드래그 앤 드롭 지원
- 이미지: JPEG, PNG, WebP, GIF
- 동영상: MP4, WebM
- 자동 이미지 압축 (1920x1080, 85% quality)
- 최대 파일 크기: 25MB
- 최대 개수: 5개
- 진행률 실시간 표시

**삭제**
- 원클릭 삭제 (확인 다이얼로그)
- GitHub에서 파일 자동 삭제
- 설정 파일 자동 업데이트

**통계**
- 현재 미디어 개수 / 최대 개수
- 마지막 업데이트 시간

### 게임 통합 (territory-game.html)

**자동 로딩**
- 페이지 로드 시 media-config.json 읽기
- 업로드된 배경 자동 사용
- 배경 없으면 기본 이미지 사용 (Picsum)

**동영상 지원**
- 동영상 배경 자동 재생
- 레벨마다 다른 배경 표시

---

## 📋 테스트 체크리스트

### 관리자 패널
- [ ] PAT 로그인 성공
- [ ] 이미지 업로드 성공
- [ ] 동영상 업로드 성공
- [ ] 진행률 표시 확인
- [ ] 미디어 그리드에 썸네일 표시
- [ ] 통계 업데이트 확인
- [ ] 미디어 삭제 성공
- [ ] 삭제 후 통계 업데이트

### 게임 통합
- [ ] 게임 로드 시 config 로딩 확인 (콘솔 메시지)
- [ ] 업로드한 배경이 게임에서 표시
- [ ] 레벨 클리어 시 배경 언락
- [ ] 여러 배경 업로드 시 순서대로 표시

### GitHub 확인
- [ ] `assets/media/backgrounds/` 에 파일 생성
- [ ] `config/media-config.json` 업데이트
- [ ] 커밋 메시지 확인 ("Add media: ...", "Delete media: ...")

---

## 🌐 GitHub Pages 배포

### 로컬 테스트 완료 후

```bash
# 변경사항 커밋
git add .
git commit -m "Add media management system"
git push origin master
```

### GitHub Pages 활성화

1. GitHub 저장소 → **Settings** → **Pages**
2. Source: **Deploy from a branch**
3. Branch: **master** (또는 main)
4. Save
5. 1-2분 대기

### 배포 확인

```
https://hyungdonglee.github.io/WebGamen-1/admin/
https://hyungdonglee.github.io/WebGamen-1/territory-game.html
```

---

## 🔧 문제 해결

### "Authentication failed"
- PAT가 정확한지 확인
- PAT에 **repo** 권한이 있는지 확인
- Repository owner/name이 정확한지 확인

### "Upload failed"
- 파일 크기 확인 (< 25MB)
- 인터넷 연결 확인
- PAT 만료 확인 (90일)

### "No media config found"
- 정상입니다 (미디어 미업로드 시)
- 기본 Picsum 이미지 사용됨
- 미디어 업로드 후 게임 새로고침

### 배경이 게임에 안 나타남
- 브라우저 콘솔 확인 (F12)
- config 파일 경로 확인
- GitHub에 파일이 실제로 있는지 확인
- 브라우저 캐시 삭제 후 재시도

---

## 📊 구현 상세

자세한 내용은 다음 문서 참고:

- **TESTING_GUIDE.md**: 상세 테스트 절차
- **IMPLEMENTATION_SUMMARY.md**: 기술 구현 상세
- **docs/PRD.md**: 제품 요구사항 문서 (v2.0)
- **docs/TECHNICAL_SPEC.md**: 기술 명세서
- **docs/ADMIN_GUIDE.md**: 관리자 가이드

---

## 🎯 다음 단계 (Phase 2)

현재 구현된 기능으로 충분히 사용 가능하지만, 향후 추가 가능:

- 랜딩 페이지 (index.html)
- 미디어 드래그로 순서 변경
- GitHub Actions 자동 배포
- 배포 상태 실시간 모니터링
- Instagram Open Graph 최적화
- 다른 게임 추가 (슈팅, 전략)

---

## 💰 비용

**현재**: **$0/month** (완전 무료!)

- GitHub Pages: 무료
- GitHub API: 무료 (5,000 요청/시간)
- 저장소: < 1GB (무료)
- 대역폭: 100GB/월 (무료)

---

## 📞 지원

문제가 발생하면:

1. 브라우저 콘솔 확인 (F12)
2. TESTING_GUIDE.md 참고
3. GitHub Issues 생성

---

**구축 완료!** 🎉

이제 Instagram 프로필에 링크를 추가하고 매주 새로운 배경으로 게임을 업데이트하세요!
