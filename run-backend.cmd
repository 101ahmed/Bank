@echo off
cd /d "%~dp0backend"
echo Starting Spring Boot API on http://127.0.0.1:8080
echo Keep this window open. Press Ctrl+C to stop.
call mvnw.cmd spring-boot:run
pause
