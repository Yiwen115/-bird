@echo off
cd /d "%~dp0worker"
echo BirdScope Cloudflare Worker deployment
where node >nul 2>nul || (echo Please install Node.js LTS first.& pause & exit /b 1)
call npx wrangler login
call npx wrangler deploy
pause
