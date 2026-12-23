@echo off
setlocal
pushd "%~dp0" || exit /b 1
node -e "process.exit(parseInt(process.versions.node) >= 24 ? 0 : 1)"
if errorlevel 1 (
 echo Node.js 24 LTS gerekli. https://nodejs.org/
 pause
 popd
 exit /b 1
)
if not exist node_modules\.bin\next.cmd (
 call npm.cmd ci
 if errorlevel 1 goto fail
)
call npm.cmd start
if errorlevel 1 goto fail
popd
exit /b 0
:fail
pause
popd
exit /b 1
