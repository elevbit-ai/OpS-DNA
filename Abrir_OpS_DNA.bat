@echo off
cd /d "%~dp0"
if exist "dist\OpS DNA.exe" (
  start "" "dist\OpS DNA.exe"
) else (
  start "" "%~dp0app\index.html"
)
