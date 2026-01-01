# 배포 가이드

## Vercel을 통한 배포 (권장)

### 방법 1: Vercel 웹사이트를 통한 배포

1. [Vercel](https://vercel.com)에 가입/로그인
2. "New Project" 클릭
3. GitHub/GitLab/Bitbucket에서 저장소 연결 또는 직접 업로드
4. 프로젝트 설정:
   - Framework Preset: Create React App
   - Build Command: `npm run build`
   - Output Directory: `build`
5. "Deploy" 클릭

### 방법 2: Vercel CLI를 통한 배포

```bash
# Vercel CLI 설치 (전역)
npm install -g vercel

# 프로젝트 디렉토리에서 실행
cd 007_memo-3
vercel

# 프로덕션 배포
vercel --prod
```

## Netlify를 통한 배포

### 방법 1: Netlify 웹사이트를 통한 배포

1. [Netlify](https://www.netlify.com)에 가입/로그인
2. "Add new site" → "Import an existing project"
3. GitHub/GitLab/Bitbucket에서 저장소 연결
4. 빌드 설정:
   - Build command: `npm run build`
   - Publish directory: `build`
5. "Deploy site" 클릭

### 방법 2: Netlify CLI를 통한 배포

```bash
# Netlify CLI 설치 (전역)
npm install -g netlify-cli

# 프로젝트 디렉토리에서 실행
cd 007_memo-3
netlify deploy --prod --dir=build
```

## GitHub Pages를 통한 배포

1. `package.json`에 homepage 추가:
   ```json
   "homepage": "https://yourusername.github.io/memo-app"
   ```

2. `gh-pages` 패키지 설치:
   ```bash
   npm install --save-dev gh-pages
   ```

3. `package.json`의 scripts에 추가:
   ```json
   "scripts": {
     "predeploy": "npm run build",
     "deploy": "gh-pages -d build"
   }
   ```

4. 배포 실행:
   ```bash
   npm run deploy
   ```

## 로컬에서 빌드 테스트

```bash
# 빌드
npm run build

# 로컬에서 빌드된 파일 테스트
npx serve -s build
```

