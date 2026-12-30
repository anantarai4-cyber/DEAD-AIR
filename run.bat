@echo off
title DEAD AIR - The First Night
cd /d "%~dp0"
where java >nul 2>nul
if errorlevel 1 (
  echo Java 17 or newer is required.
  echo Install a Java 17 runtime, then run this file again.
  pause
  exit /b 1
)
java -Xms512m -Xmx3g -cp "DEAD-AIR.jar;lib/*" com.deadair.DeadAir
if errorlevel 1 (
  echo.
  echo DEAD AIR stopped because of an error.
  pause
)
