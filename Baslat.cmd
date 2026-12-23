@echo off
setlocal
pushd "%~dp0" || exit /b 1
node -e "process.exit(parseInt(process.versions.node) >= 18 ? 0 : 1)"
if errorlevel 1 (
  echo Node.js 18 veya ustu gerekli. https://nodejs.org/ adresinden LTS surumunu kurun.
  pause
  popd
  exit /b 1
)
node server.js --open
if errorlevel 1 pause
popd
