@echo off
title VenueVista EventPro - Angular Frontend
echo =====================================================================
echo  VenueVista: EventPro Ticketing ^& Venue Management - Frontend
echo  Angular 19 Standalone Components, Glassmorphic Media Theme
echo =====================================================================
echo.
cd /d "%~dp0frontend"
echo Starting Angular dev server on http://localhost:4200 ...
echo.
call npm start
pause
