@echo off
title VenueVista EventPro - Spring Boot Backend
echo =====================================================================
echo  VenueVista: EventPro Ticketing ^& Venue Management - Backend
echo  Java, Spring Boot, Oracle DB / H2 Compatibility Mode
echo =====================================================================
echo.
cd /d "%~dp0backend"
echo Starting Spring Boot backend on http://localhost:8080 ...
echo H2 Console available at http://localhost:8080/h2-console
echo.
call mvnw.cmd spring-boot:run
pause
