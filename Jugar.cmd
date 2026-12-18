@echo off
setlocal
cd /d "%~dp0"
where.exe node >nul 2>nul
if errorlevel 1 goto simple
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 20 ? 0 : 1)"
if errorlevel 1 goto simple
node tools\jugar.mjs
if not errorlevel 1 exit /b
:simple
start "" "%~dp0Almeria.html"
