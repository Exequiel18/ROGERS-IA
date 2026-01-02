@echo off
chcp 65001 >nul
color 0A
cls
echo ==========================================================
echo 🚚 MUDANZA ANTIGRAVITY: C: -> D: (Elements)
echo ==========================================================
echo.
echo Este script hara una copia espejo de tu proyecto ROGERS IA
echo desde el Escritorio al disco D:.
echo.
echo ⚠️  IMPORTANTE: 
echo 1. Cierra todos los archivos abiertos en Cursor.
echo 2. Deten cualquier terminal de Node.js corriendo.
echo.
pause

echo.
echo 🔍 Verificando disco D:...
if not exist "D:\" (
    color 0C
    echo ❌ ERROR: No se detecta el disco D: (Elements).
    echo Por favor conecta el disco y vuelve a intentar.
    pause
    exit
)
echo ✅ Disco D: detectado.

echo.
echo 🚀 Iniciando clonado (ROBOCOPY)...
echo     Origen: %~dp0..
echo     Destino: D:\ROGERS IA
echo.

:: Creamos directorio destino
if not exist "D:\ROGERS IA" mkdir "D:\ROGERS IA"

:: Copiamos todo excepto carpetas basura o muy pesadas innecesarias para la migración inicial segura
:: /MIR = Espejo (copia todo, borra en destino lo que no este en origen)
:: /XD = Excluir directorios (.git a veces da problemas de permisos si esta en uso, pero lo intentaremos copiar)
:: Probamos copia robusta.
robocopy "%~dp0.." "D:\ROGERS IA" /E /ZB /DCOPY:T /COPYALL /R:1 /W:1 /XD ".gemini" "dist" ".next" "temp-test-antigravity"

echo.
if %ERRORLEVEL% GEQ 8 (
    color 0C
    echo ❌ Hubo errores criticos durante la copia. Revisa el output arriba.
) else (
    echo ✅ MUDANZA COMPLETADA EXITOSAMENTE.
    echo.
    echo Pasos Siguientes:
    echo 1. Cierra esta ventana.
    echo 2. Abre Cursor.
    echo 3. Ve a "File > Open Folder" y selecciona "D:\ROGERS IA".
    echo 4. Ejecuta "npm install" para asegurar las dependencias.
)

echo.
pause
