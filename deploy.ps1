# 배포 스크립트
Write-Host "메모 앱 배포를 시작합니다..." -ForegroundColor Green

# 빌드 확인
Write-Host "`n1. 프로젝트 빌드 중..." -ForegroundColor Yellow
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "빌드 실패! 배포를 중단합니다." -ForegroundColor Red
    exit 1
}

Write-Host "빌드 완료!" -ForegroundColor Green

# Vercel CLI 확인
Write-Host "`n2. Vercel CLI 확인 중..." -ForegroundColor Yellow
$vercelInstalled = Get-Command vercel -ErrorAction SilentlyContinue

if (-not $vercelInstalled) {
    Write-Host "Vercel CLI가 설치되어 있지 않습니다. 설치 중..." -ForegroundColor Yellow
    npm install -g vercel
}

# Vercel 로그인 확인
Write-Host "`n3. Vercel 인증 확인 중..." -ForegroundColor Yellow
vercel whoami 2>&1 | Out-Null

if ($LASTEXITCODE -ne 0) {
    Write-Host "Vercel에 로그인이 필요합니다." -ForegroundColor Yellow
    Write-Host "다음 명령어를 실행하세요: vercel login" -ForegroundColor Cyan
    vercel login
}

# 배포 실행
Write-Host "`n4. 배포 시작..." -ForegroundColor Yellow
Write-Host "프로덕션 배포를 원하면 'y', 프리뷰 배포를 원하면 'n'을 입력하세요." -ForegroundColor Cyan

$deployProd = Read-Host "프로덕션 배포? (y/n)"

if ($deployProd -eq "y" -or $deployProd -eq "Y") {
    Write-Host "프로덕션 배포를 진행합니다..." -ForegroundColor Green
    vercel --prod --yes
} else {
    Write-Host "프리뷰 배포를 진행합니다..." -ForegroundColor Green
    vercel --yes
}

Write-Host "`n배포 완료!" -ForegroundColor Green

