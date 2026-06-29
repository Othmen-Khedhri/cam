# ============================================================
# Camera Surveillance System - Full Stack Setup Script
# Run this as Administrator on a fresh Windows PC
# ============================================================

$ErrorActionPreference = "Stop"

function Write-Step($msg) {
    Write-Host "`n============================================================" -ForegroundColor Cyan
    Write-Host "  $msg" -ForegroundColor Cyan
    Write-Host "============================================================" -ForegroundColor Cyan
}

function Test-Command($cmd) {
    try { Get-Command $cmd -ErrorAction Stop; return $true }
    catch { return $false }
}

# ------- 1. Node.js (LTS) -------
Write-Step "1/5  Checking Node.js"
if (Test-Command "node") {
    $nodeVer = node -v
    Write-Host "Node.js already installed: $nodeVer" -ForegroundColor Green
} else {
    Write-Host "Installing Node.js LTS via winget..." -ForegroundColor Yellow
    winget install --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")
    Write-Host "Node.js installed: $(node -v)" -ForegroundColor Green
}

# ------- 2. Git -------
Write-Step "2/5  Checking Git"
if (Test-Command "git") {
    $gitVer = git --version
    Write-Host "Git already installed: $gitVer" -ForegroundColor Green
} else {
    Write-Host "Installing Git via winget..." -ForegroundColor Yellow
    winget install --id Git.Git --accept-source-agreements --accept-package-agreements
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")
    Write-Host "Git installed: $(git --version)" -ForegroundColor Green
}

# ------- 3. MongoDB -------
Write-Step "3/5  Checking MongoDB"
$mongoInstalled = $false
try {
    if (Test-Command "mongod") { $mongoInstalled = $true }
    elseif (Test-Path "C:\Program Files\MongoDB\Server") { $mongoInstalled = $true }
} catch {}

if ($mongoInstalled) {
    Write-Host "MongoDB already installed" -ForegroundColor Green
} else {
    Write-Host "Installing MongoDB Community Server via winget..." -ForegroundColor Yellow
    winget install --id MongoDB.Server --accept-source-agreements --accept-package-agreements
    Write-Host "MongoDB installed" -ForegroundColor Green
}

# Make sure MongoDB service is running
Write-Host "Ensuring MongoDB service is running..." -ForegroundColor Yellow
try {
    $svc = Get-Service -Name "MongoDB" -ErrorAction Stop
    if ($svc.Status -ne "Running") {
        Start-Service -Name "MongoDB"
        Write-Host "MongoDB service started" -ForegroundColor Green
    } else {
        Write-Host "MongoDB service is already running" -ForegroundColor Green
    }
} catch {
    Write-Host "MongoDB service not found - you may need to start mongod manually" -ForegroundColor Yellow
    Write-Host "  Run:  mongod --dbpath C:\data\db" -ForegroundColor Yellow
    if (-not (Test-Path "C:\data\db")) {
        New-Item -ItemType Directory -Force -Path "C:\data\db" | Out-Null
        Write-Host "  Created C:\data\db directory" -ForegroundColor Yellow
    }
}

# ------- 4. Install project dependencies -------
Write-Step "4/5  Installing project dependencies"

$projectRoot = $PSScriptRoot

Write-Host "`nInstalling server dependencies..." -ForegroundColor Yellow
Set-Location "$projectRoot\server"
npm install
Write-Host "Server dependencies installed" -ForegroundColor Green

Write-Host "`nInstalling client dependencies..." -ForegroundColor Yellow
Set-Location "$projectRoot\client"
npm install
Write-Host "Client dependencies installed" -ForegroundColor Green

Set-Location $projectRoot

# ------- 5. Environment file -------
Write-Step "5/5  Checking .env file"
$envPath = "$projectRoot\server\.env"
if (Test-Path $envPath) {
    Write-Host ".env file already exists" -ForegroundColor Green
} else {
    @"
PORT=5000
MONGO_URI=mongodb://localhost:27017/camera-surveillance
JWT_SECRET=camera_surveillance_jwt_secret_key_2024
"@ | Out-File -Encoding utf8 -FilePath $envPath
    Write-Host ".env file created at server\.env" -ForegroundColor Green
}

# ------- Done -------
Write-Host "`n" -NoNewline
Write-Host "============================================================" -ForegroundColor Green
Write-Host "  SETUP COMPLETE!" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Installed stack:" -ForegroundColor White
Write-Host "    - Node.js (LTS)        runtime" -ForegroundColor White
Write-Host "    - npm                   package manager" -ForegroundColor White
Write-Host "    - Git                   version control" -ForegroundColor White
Write-Host "    - MongoDB               database" -ForegroundColor White
Write-Host "    - Express               server framework" -ForegroundColor White
Write-Host "    - React + Vite          frontend" -ForegroundColor White
Write-Host "    - Tailwind CSS          styling" -ForegroundColor White
Write-Host ""
Write-Host "  To run the project:" -ForegroundColor Yellow
Write-Host "    1. Start server:  cd server && npm run dev" -ForegroundColor White
Write-Host "    2. Start client:  cd client && npm run dev" -ForegroundColor White
Write-Host "    3. Seed database: cd server && npm run seed" -ForegroundColor White
Write-Host ""
