@echo off

set "AppDir=%ProgramFiles%\Yield Revealed"
cd /d "%AppDir%" >nul 2>&1 || (echo Application not found at default path ^(%ProgramFiles%^). & pause & exit /b 1)

node server.js
