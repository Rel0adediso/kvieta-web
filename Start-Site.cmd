@echo off
cd /d "%~dp0"
echo Starting the Kvieta website. Keep this window open while using the site.
echo Open the Local address printed below in your browser.
call npm.cmd run dev -- --host 127.0.0.1
pause
