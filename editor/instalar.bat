@echo off
chcp 65001 >nul
title Instalar el editor de video viral
cd /d "%~dp0"
echo.
echo  == Editor de video viral: instalacion ==
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo  No encuentro Node.js. Instalalo desde https://nodejs.org ^(version LTS^) y vuelve a abrir este archivo.
  start https://nodejs.org
  pause
  exit /b 1
)
for /f "delims=" %%v in ('node -v') do echo  Node.js %%v encontrado.
echo  Instalando dependencias ^(puede tardar unos minutos: incluye ffmpeg^)...
call npm install --no-audit --no-fund
if errorlevel 1 (
  echo  Fallo la instalacion. Revisa tu conexion e intentalo otra vez.
  pause
  exit /b 1
)
echo  Compilando...
call npm run build
if errorlevel 1 (
  echo  Fallo la compilacion.
  pause
  exit /b 1
)
set "ENTRY=%~dp0dist\index.js"
set "ENTRY_JSON=%ENTRY:\=\\%"
echo.
echo  ============================================================
echo   Listo. Ahora en Claude Desktop:
echo   Configuracion ^> Desarrollador ^> Editar configuracion
echo   y anade dentro de "mcpServers":
echo.
echo     "video-editor": {
echo       "command": "node",
echo       "args": ["%ENTRY_JSON%"]
echo     }
echo.
echo   Despues reinicia Claude Desktop.
echo  ============================================================
echo.
(
echo "video-editor": {
echo   "command": "node",
echo   "args": ["%ENTRY_JSON%"]
echo }
) > "%~dp0config-para-claude.txt"
echo  ^(Lo tienes copiado tambien en config-para-claude.txt^)
echo.
choice /C SN /M " Ver e instalar complementos opcionales (Remotion, HyperFrames, video-use, Blender)"
if not errorlevel 2 call "%~dp0instalar-extras.bat"
pause
