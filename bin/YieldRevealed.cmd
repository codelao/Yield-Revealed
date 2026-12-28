@echo off

set "AppDir=%ProgramFiles%\Yield Revealed"
cd /d "%AppDir%" || (echo Application not found at default path (%ProgramFiles%). & pause & exit /b 1)

node server.js
