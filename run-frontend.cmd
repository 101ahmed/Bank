@echo off
cd /d "%~dp0frontend"
echo Starting Angular on http://127.0.0.1:4200
echo Keep this window open. Press Ctrl+C to stop.
call npm start
pause
