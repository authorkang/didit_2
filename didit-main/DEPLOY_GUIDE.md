# Didit PWA 배포 가이드 (초보자용)

이 가이드는 GitHub를 통해 Didit 앱을 PWA(Progressive Web App)로 배포하는 방법을 단계별로 설명합니다.

## 📋 준비사항

1. **GitHub 계정** (없으면 https://github.com 에서 가입)
2. **Git 설치** (없으면 https://git-scm.com/downloads 에서 다운로드)
3. **이미 설치된 Node.js** (이미 설치하셨습니다!)

---

## 🚀 단계별 배포 방법

### 1단계: 필요한 패키지 설치

터미널(PowerShell)을 열고 프로젝트 폴더로 이동한 후 다음 명령어를 실행하세요:

```powershell
cd C:\Users\rkdxo\Desktop\didit-main\didit-main
npm install
```

이 명령어는 PWA 기능을 위한 새로운 패키지들을 설치합니다.

---

### 2단계: GitHub에 저장소 만들기

1. **GitHub 웹사이트 접속**
   - https://github.com 에 로그인

2. **새 저장소 만들기**
   - 오른쪽 상단의 **"+"** 버튼 클릭 → **"New repository"** 선택
   - Repository name: `didit` (또는 원하는 이름)
   - Description: "스케줄/계획 관리 PWA 앱" (선택사항)
   - **Public** 선택 (무료로 사용 가능)
   - **"Add a README file"** 체크 해제 (이미 파일이 있으므로)
   - **"Create repository"** 버튼 클릭

3. **저장소 URL 복사**
   - 생성된 페이지에서 초록색 **"Code"** 버튼 클릭
   - HTTPS 주소를 복사 (예: `https://github.com/사용자이름/didit.git`)

---

### 3단계: 파일을 GitHub에 업로드

**이미 저장소를 만드셨다면** (예: https://github.com/authorkang/didit_1), 다음 중 하나의 방법을 선택하세요:

#### 방법 A: GitHub Desktop 사용 (가장 쉬움! ⭐ 추천)
1. https://desktop.github.com 에서 GitHub Desktop 다운로드 및 설치
2. GitHub Desktop 실행 후 로그인
3. **File** → **Add Local Repository** → 프로젝트 폴더 선택
4. **Commit to main** → **Publish repository** 클릭

자세한 방법은 `UPLOAD_GUIDE.md` 파일을 참고하세요!

#### 방법 B: Git 명령어 사용
프로젝트 폴더에서 다음 명령어들을 **순서대로** 실행하세요:

```powershell
# Git 초기화
git init

# 모든 파일 추가
git add .

# 첫 번째 커밋 (저장)
git commit -m "Initial commit: Didit PWA app"

# GitHub 저장소 연결 (여기서 YOUR_USERNAME과 YOUR_REPO_NAME을 실제 값으로 변경하세요)
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# GitHub에 업로드
git branch -M main
git push -u origin main
```

**예시** (이미 저장소를 만드셨다면):
```powershell
git remote add origin https://github.com/authorkang/didit_1.git
```

---

### 4단계: GitHub Pages 설정

1. **GitHub 저장소 페이지로 이동**
   - https://github.com/사용자이름/저장소이름 접속

2. **Settings 메뉴 클릭**
   - 저장소 상단 메뉴에서 **"Settings"** 클릭

3. **Pages 설정**
   - 왼쪽 사이드바에서 **"Pages"** 클릭
   - Source에서 **"GitHub Actions"** 선택
   - **"Save"** 버튼 클릭

   **참고**: 프로젝트에 이미 `.github/workflows/deploy.yml` 파일이 포함되어 있어서, 코드를 푸시하면 자동으로 배포가 시작됩니다!

---

### 5단계: 배포 완료 및 확인

1. **배포 대기**
   - 저장소의 **"Actions"** 탭 클릭
   - "Deploy to GitHub Pages" 작업이 실행되는 것을 확인
   - 작업이 완료될 때까지 대기 (약 2-3분)
   - 초록색 체크 표시(✓)가 나타나면 완료!

2. **사이트 주소 확인**
   - Settings → Pages로 이동
   - "Your site is live at" 아래에 표시된 주소 확인
   - 주소 형식: `https://사용자이름.github.io/저장소이름/`
   - 처음 배포는 5-10분 정도 걸릴 수 있습니다

3. **사이트 접속**
   - 브라우저에서 위 주소로 접속
   - 정상적으로 작동하는지 확인

---

### 6단계: PWA로 설치하기

1. **모바일 기기에서**
   - 사이트에 접속
   - 브라우저 메뉴에서 **"홈 화면에 추가"** 또는 **"Add to Home Screen"** 선택
   - 앱 아이콘이 홈 화면에 추가됨

2. **데스크톱에서 (Chrome/Edge)**
   - 주소창 오른쪽의 **설치 아이콘** 클릭
   - 또는 브라우저 메뉴에서 **"앱 설치"** 선택

---

## 🔄 업데이트 방법

코드를 수정한 후 다시 배포하려면:

```powershell
# 변경사항 추가
git add .

# 커밋
git commit -m "업데이트 내용 설명"

# GitHub에 업로드
git push
```

업로드 후 GitHub Actions가 자동으로 빌드하고 배포합니다 (약 2-3분 소요).

---

## ❓ 문제 해결

### 사이트가 표시되지 않을 때
- Settings → Pages에서 Source가 "GitHub Actions"로 설정되었는지 확인
- Actions 탭에서 빌드가 성공했는지 확인
- 처음 배포는 5-10분 정도 걸릴 수 있으니 잠시 기다려보세요

### PWA 설치 옵션이 보이지 않을 때
- HTTPS로 접속했는지 확인 (GitHub Pages는 자동으로 HTTPS 제공)
- 브라우저가 PWA를 지원하는지 확인 (Chrome, Edge, Safari 권장)

### 빌드 오류가 발생할 때
- Actions 탭에서 오류 메시지 확인
- 로컬에서 `npm run build` 명령어로 빌드가 되는지 확인

---

## 📱 완료!

이제 Didit 앱이 PWA로 배포되었습니다! 
사용자들은 웹사이트처럼 접속하거나, 앱처럼 홈 화면에 설치해서 사용할 수 있습니다.

추가 질문이 있으면 언제든지 물어보세요! 🎉
