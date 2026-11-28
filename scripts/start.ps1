# METEO INTELLIGENCE — PowerShell Startup Script
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   METEO INTELLIGENCE // Built for Operations" -ForegroundColor White
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Start Backend in background or new window
Write-Host "[1/2] Launching FastAPI Backend on http://localhost:8000..." -ForegroundColor Green
$backendJob = Start-Process -FilePath "backend\venv\Scripts\python.exe" -ArgumentList "-m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload" -WorkingDirectory "backend" -PassThru

# 2. Start Frontend
Write-Host "[2/2] Launching Vite Frontend on http://localhost:5173..." -ForegroundColor Green
Set-Location frontend
npm run dev
