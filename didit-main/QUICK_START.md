# 🚀 빠른 시작 가이드

## 1️⃣ 패키지 설치
```powershell
cd C:\Users\rkdxo\Desktop\didit-main\didit-main
npm install
```

## 2️⃣ GitHub 저장소 만들기
1. https://github.com 접속
2. 오른쪽 상단 **"+"** → **"New repository"**
3. 이름 입력 (예: `didit`)
4. **Public** 선택
5. **"Create repository"** 클릭

## 3️⃣ 코드 업로드
```powershell
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/사용자이름/저장소이름.git
git branch -M main
git push -u origin main
```

## 4️⃣ GitHub Pages 활성화
1. GitHub 저장소 → **Settings** → **Pages**
2. Source: **"GitHub Actions"** 선택
3. **Save** 클릭

## 5️⃣ 배포 완료!
- **Actions** 탭에서 배포 진행 상황 확인
- 완료 후 **Settings** → **Pages**에서 사이트 주소 확인
- 주소 형식: `https://사용자이름.github.io/저장소이름/`

## 📱 PWA 설치
- 모바일: 브라우저 메뉴 → "홈 화면에 추가"
- 데스크톱: 주소창 오른쪽 설치 아이콘 클릭

자세한 설명은 `DEPLOY_GUIDE.md` 파일을 참고하세요!
