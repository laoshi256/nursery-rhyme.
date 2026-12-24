@echo off
setlocal
chcp 65001 >nul
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\export-playable.ps1" %*
set "RC=%ERRORLEVEL%"
echo.
if "%RC%"=="0" (
  echo [OK] RainseedStudio-playable.zip is ready in the project folder.
) else (
  echo [ERROR] Packaging failed. Please read the message above.
)
if not "%RAINSEED_NO_PAUSE%"=="1" pause
exit /b %RC%
