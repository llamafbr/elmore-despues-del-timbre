@echo off
setlocal
set "game=%LOCALAPPDATA%\RubensTeamGames\Elmore"
if not exist "%game%" mkdir "%game%" || goto failed
set "tempGame=%game%\elmore-%RANDOM%-%RANDOM%.tmp"
copy /b "%~dp0index.html" "%tempGame%" >nul || goto failed
move /y "%tempGame%" "%game%\index.html" >nul || goto failed
for %%B in (
  "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
  "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
  "%ProgramFiles%\Google\Chrome\Application\chrome.exe"
  "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"
) do if exist %%B (
  start "" %%B --app="file:///%game:\=/%/index.html"
  exit /b 0
)
start "" "%game%\index.html"
exit /b 0

:failed
if defined tempGame if exist "%tempGame%" del "%tempGame%"
echo No se pudo copiar el juego. Cierra la ventana de Elmore y vuelve a abrir este lanzador.
pause
exit /b 1
