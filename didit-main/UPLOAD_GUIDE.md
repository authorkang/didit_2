# 📤 GitHub에 파일 업로드하는 방법 (3가지)

이미 저장소(https://github.com/authorkang/didit_1)를 만드셨으니, 파일을 업로드하는 방법을 알려드립니다!

---

## 방법 1: GitHub Desktop 사용 (가장 쉬움! ⭐ 추천)

### 1단계: GitHub Desktop 설치
1. https://desktop.github.com 접속
2. **"Download for Windows"** 클릭하여 다운로드
3. 설치 파일 실행하여 설치

### 2단계: GitHub Desktop으로 업로드
1. **GitHub Desktop 실행**
2. **"Sign in to GitHub.com"** 클릭하여 로그인
3. **"File"** → **"Add Local Repository"** 클릭
4. **"Choose..."** 버튼 클릭
5. 프로젝트 폴더 선택: `C:\Users\rkdxo\Desktop\didit-main\didit-main`
6. **"Add repository"** 클릭
7. 왼쪽 하단에 변경사항이 표시됨
8. **"Commit to main"** 버튼 클릭 (메시지 입력: "Initial commit")
9. **"Publish repository"** 버튼 클릭
10. Repository name: `didit_1` 입력
11. **"Publish repository"** 클릭

완료! 🎉

---

## 방법 2: 웹 인터페이스 사용 (파일이 적을 때만)

**주의**: 파일이 많아서 이 방법은 비추천합니다. 하지만 원하시면:

1. https://github.com/authorkang/didit_1 접속
2. **"uploading an existing file"** 링크 클릭 (또는 **"Add file"** → **"Upload files"**)
3. 파일을 드래그 앤 드롭으로 업로드
   - **문제**: 폴더를 직접 업로드할 수 없어서 파일을 하나씩 선택해야 함
   - **해결책**: 모든 파일을 선택해서 한 번에 업로드 (Ctrl+A로 전체 선택)

4. 하단에 커밋 메시지 입력: "Initial commit"
5. **"Commit changes"** 클릭

---

## 방법 3: Git 명령어 사용 (터미널)

이미 저장소를 만드셨으니, 다음 명령어만 실행하세요:

```powershell
# 프로젝트 폴더로 이동
cd C:\Users\rkdxo\Desktop\didit-main\didit-main

# Git 초기화
git init

# 모든 파일 추가
git add .

# 커밋
git commit -m "Initial commit"

# GitHub 저장소 연결
git remote add origin https://github.com/authorkang/didit_1.git

# 업로드
git branch -M main
git push -u origin main
```

**주의**: Git이 설치되어 있어야 합니다. 설치 안 되어 있으면 방법 1(GitHub Desktop)을 사용하세요!

---

## 🎯 추천 순서

1. **방법 1 (GitHub Desktop)** - 가장 쉬움! GUI로 클릭만 하면 됨
2. **방법 3 (Git 명령어)** - 빠르지만 명령어를 입력해야 함
3. **방법 2 (웹 인터페이스)** - 파일이 많아서 비효율적

---

## 다음 단계

파일 업로드가 완료되면:
1. **Settings** → **Pages** → Source를 **"GitHub Actions"**로 설정
2. **Actions** 탭에서 자동 배포 확인
3. 배포 완료 후 사이트 주소 확인!
