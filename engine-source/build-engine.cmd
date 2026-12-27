@echo off
setlocal
rem Manual opt-in local build. Installs no dependencies and does not run the output.
where git >nul 2>nul || (echo Git for Windows is required. & exit /b 1)
where go >nul 2>nul || (echo Install Go 1.27.0 before building. & exit /b 1)
set "GOTOOLCHAIN=local"
set "GOFLAGS="
set "GOEXPERIMENT="
set "GOFIPS140="
set "GOWORK=off"
go version | findstr /L /C:" go1.27.0 " >nul || (echo Go 1.27.0 is required. & exit /b 1)
set "HERE=%~dp0"
set "OUT=%~dp0..\runtime\gcsim-paired.exe"
if not "%~1"=="" set "OUT=%~f1"
if exist "%OUT%" (echo Output exists. No existing executable will be overwritten. & exit /b 1)
set "REV=00844bb85850969ed23eaeefb8043b8692602368"
set "BASE=https://github.com/KQM-git/kqmsim.git"
if defined ENGINE_GIT_SOURCE set "BASE=%ENGINE_GIT_SOURCE%"
set "WORK=%TEMP%\genshin-engine-build-%RANDOM%-%RANDOM%-%RANDOM%"
if exist "%WORK%" (echo Temporary directory collision. Try again. & exit /b 1)
mkdir "%WORK%" || exit /b 1
git -C "%WORK%" init -q || goto :fail
git -C "%WORK%" -c core.autocrlf=false fetch -q --depth=1 "%BASE%" "%REV%" || goto :fail
git -C "%WORK%" -c core.autocrlf=false checkout -q --detach FETCH_HEAD || goto :fail
for /f "delims=" %%H in ('git -C "%WORK%" rev-parse HEAD') do set "ACTUAL=%%H"
if /I not "%ACTUAL%"=="%REV%" goto :fail
git -C "%WORK%" apply --whitespace=nowarn "%HERE%patches\01-paired-seed.patch" || goto :fail
git -C "%WORK%" apply --whitespace=nowarn "%HERE%patches\02-round-proof.patch" || goto :fail
git -C "%WORK%" apply --whitespace=nowarn "%HERE%patches\03-buff-audit.patch" || goto :fail
git -C "%WORK%" apply --whitespace=nowarn "%HERE%patches\04-rotation-qa.patch" || goto :fail
git -C "%WORK%" apply --whitespace=nowarn "%HERE%patches\05-inventory-conditional-qa.patch" || goto :fail
git -C "%WORK%" apply --whitespace=nowarn "%HERE%patches\06-mualani-a4-independent-expiry.patch" || goto :fail
git -C "%WORK%" apply --whitespace=nowarn "%HERE%patches\07-scarlet-stack-snapshot.patch" || goto :fail
git -C "%WORK%" apply --whitespace=nowarn "%HERE%patches\08-optimizer-paired-sample.patch" || goto :fail
set "GOOS=windows"
set "GOARCH=amd64"
set "GOAMD64=v1"
set "CGO_ENABLED=0"
pushd "%WORK%" || goto :fail
go build -p 3 -buildvcs=false -trimpath -mod=readonly -ldflags "-X github.com/genshinsim/gcsim/pkg/simulator.sha1ver=%REV%-paired-seed1-roundproof1-buffaudit6" -o cli-output.exe ./cmd/gcsim
set "STATUS=%ERRORLEVEL%"
popd
if not "%STATUS%"=="0" goto :fail
powershell -NoProfile -Command "$ErrorActionPreference='Stop'; $f=Join-Path $env:WORK 'cli-output.exe'; if((Get-FileHash -LiteralPath $f -Algorithm SHA256).Hash -ne '9d15c3d31a4f3a584888c13924b74c04195ee4eb6246fb900fe1b3a1942b9c95'){throw 'Unexpected native engine digest'}; [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName([IO.Path]::GetFullPath($env:OUT))) | Out-Null; [IO.File]::Copy($f,$env:OUT,$false)" || goto :fail
rmdir /s /q "%WORK%"
echo Built locally: "%OUT%"
exit /b 0
:fail
rmdir /s /q "%WORK%"
echo Build failed. No unverified engine was installed.
exit /b 1
