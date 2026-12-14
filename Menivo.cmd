@echo off
setlocal
cd /d "%~dp0"
title Menivo
where node >nul 2>nul
if errorlevel 1 (
 echo Node.js 24 gerekli.
 pause
 exit /b 1
)
if not exist node_modules\@molecule\api-ai-translation-bergamot call npm.cmd ci
if errorlevel 1 (
 echo Kurulum tamamlanamadi.
 pause
 exit /b 1
)
node launcher.js
if errorlevel 1 pause
