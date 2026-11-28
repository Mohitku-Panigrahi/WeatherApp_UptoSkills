@echo off
title METEO INTELLIGENCE LAUNCHER
echo ========================================================
echo    METEO INTELLIGENCE // Built for Operations
echo ========================================================

echo [1/2] Starting FastAPI Backend on http://localhost:8000...
start cmd /k "cd backend && venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload"

echo [2/2] Starting Vite Frontend on http://localhost:5173...
cd frontend
npm run dev
