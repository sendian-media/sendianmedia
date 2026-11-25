@echo off
cd /d "%~dp0"
node --version || (echo Install Node.js 22 or later & pause & exit /b 1)
call npm run build || (pause & exit /b 1)
echo Open http://localhost:4321/en/ in your browser.
node scripts/serve.mjs
pause
