@echo off
rem Native-messaging host launched by Chrome/Edge when you press "Update now".
powershell.exe -NoLogo -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "%~dp0updater.ps1" %*
