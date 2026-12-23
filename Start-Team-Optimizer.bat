@echo off
setlocal
pushd "%~dp0" || exit /b 1
if exist "%~dp0runtime\node.exe" (
  if not exist "%~dp0runtime\gcsim-paired.exe" (
    echo The portable package is incomplete. Extract the entire release ZIP.
    pause
    popd
    exit /b 1
  )
  set "GCSIM_PATH=%~dp0runtime\gcsim-paired.exe"
  "%~dp0runtime\node.exe" tools\team-optimizer\launch.mjs --standalone %*
) else (
  where node.exe >nul 2>&1
  if errorlevel 1 (
    echo Download the Windows portable ZIP from https://github.com/frog11t/genshin-team-optimizer/releases .
    echo Source builds: see BUILDING.md.
    pause
    popd
    exit /b 1
  )
  node.exe tools\team-optimizer\launch.mjs --standalone %*
)
set "rc=%errorlevel%"
popd
if not "%rc%"=="0" pause
exit /b %rc%
