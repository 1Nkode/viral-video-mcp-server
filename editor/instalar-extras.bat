@echo off
chcp 65001 >nul
title Complementos del editor de video viral
echo.
echo  == Complementos opcionales ==
echo  Son skills para Claude Code que se complementan con el editor.
echo  En la app de Claude, las skills se anaden en Personalizar ^> Skills.
echo.
where npx >nul 2>nul
if errorlevel 1 (
  echo  No encuentro npx ^(viene con Node.js^). Instala Node.js desde https://nodejs.org y vuelve a abrir este archivo.
  pause
  exit /b 1
)
for /f "tokens=1 delims=." %%v in ('node -p "process.versions.node"') do set NODE_MAJOR=%%v

choice /C SN /M " Instalar las skills de Remotion (titulos y animaciones con codigo)"
if errorlevel 2 goto hyper
call npx -y skills add remotion-dev/skills -g -a claude-code -y
if errorlevel 1 (echo  ^(Remotion: fallo la instalacion^)) else (echo  Remotion instalado.)

:hyper
echo.
if %NODE_MAJOR% LSS 22 (
  echo  HyperFrames necesita Node 22 o superior ^(tienes %NODE_MAJOR%^). Actualiza Node para instalarlo.
  goto videouse
)
choice /C SN /M " Instalar HyperFrames y Embedded Captions (motion graphics y subtitulos cinematograficos)"
if errorlevel 2 goto videouse
call npx -y skills add heygen-com/hyperframes --skill hyperframes -g -a claude-code -y
call npx -y skills add heygen-com/hyperframes --skill embedded-captions -g -a claude-code -y
echo  HyperFrames listo ^(si algo fallo, se ve arriba^).

:videouse
echo.
echo  video-use edita conversando, pero transcribe con ElevenLabs: necesita Python y una clave de pago.
echo  El editor ya transcribe gratis en tu PC, asi que es opcional.
choice /C SN /M " Descargar video-use"
if errorlevel 2 goto blender
where git >nul 2>nul
if errorlevel 1 (
  echo  Necesitas git ^(https://git-scm.com^). Saltando.
  goto blender
)
if exist "%USERPROFILE%\.claude\skills\video-use" (
  echo  video-use ya estaba descargado.
) else (
  git clone https://github.com/browser-use/video-use "%USERPROFILE%\.claude\skills\video-use"
)
echo  Para terminarlo, abre Claude Code y escribe: Set up video-use for me

:blender
echo.
set "BL="
for /d %%d in ("%ProgramFiles%\Blender Foundation\Blender*") do set "BL=%%d"
if defined BL (
  echo  Blender encontrado: %BL%
) else (
  echo  No encuentro Blender. Para animaciones 3D descargalo en https://www.blender.org ^(5.1 o superior^).
  choice /C SN /M " Abrir la pagina de descarga de Blender"
  if not errorlevel 2 start https://www.blender.org/download/
)

echo.
echo  ============================================================
echo   Conector publico ^(consejo de audiencia, memoria, animacion^):
echo   Claude ^> Personalizar ^> Conectores ^> Anadir conector personalizado
echo   https://viral-video-mcp-server.nksleepp.workers.dev/mcp
echo.
echo   Opcional, video generado con IA ^(suscripcion de pago^): Higgsfield
echo   https://mcp.higgsfield.ai/mcp
echo  ============================================================
echo.
pause
