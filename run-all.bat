@echo off
title VenueVista EventPro - Fullstack Launcher
echo =====================================================================
echo  Launching VenueVista: EventPro Fullstack Application
echo  1. Backend:  http://localhost:8080 (Spring Boot + Oracle/H2)
echo  2. Frontend: http://localhost:4200 (Angular 19)
echo =====================================================================
echo.

echo Starting Backend in separate window...
start "VenueVista-Backend" cmd /c "cd /d %~dp0backend && mvnw.cmd spring-boot:run"

echo Starting Frontend in separate window...
start "VenueVista-Frontend" cmd /c "cd /d %~dp0frontend && npm start"

echo.
echo Both services are booting up!
echo - Frontend URL: http://localhost:4200
echo - Backend API:  http://localhost:8080/api/events
echo - H2 Console:   http://localhost:8080/h2-console
echo.
pause
