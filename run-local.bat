@echo off
setlocal

cd /d "%~dp0"
echo Starting DB Tycoon local dev server...
echo.
corepack pnpm dev

if errorlevel 1 (
  echo.
  echo Failed to start DB Tycoon.
  pause
)
