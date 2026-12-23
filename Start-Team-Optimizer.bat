@echo off
setlocal
pushd "%~dp0" || exit /b 1
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Node.js 24.x is required. Install it from https://nodejs.org/en/download, then run this file again.
  pause
  popd
  exit /b 1
)
node.exe tools\team-optimizer\launch.mjs --standalone
set "rc=%errorlevel%"
popd
if not "%rc%"=="0" pause
exit /b %rc%
