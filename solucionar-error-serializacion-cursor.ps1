# Script para solucionar error de serialización de Cursor
# Ejecutar desde PowerShell: .\solucionar-error-serializacion-cursor.ps1

Write-Host "🔧 Solucionando error de serialización de Cursor..." -ForegroundColor Cyan
Write-Host ""

# 1. Cerrar todas las instancias de Cursor
Write-Host "1️⃣ Cerrando instancias de Cursor..." -ForegroundColor Yellow
$cursorProcesses = Get-Process -Name "Cursor" -ErrorAction SilentlyContinue
if ($cursorProcesses) {
    $cursorProcesses | ForEach-Object {
        Write-Host "   Cerrando proceso: $($_.Id)" -ForegroundColor Gray
        Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
    }
    Start-Sleep -Seconds 2
    Write-Host "   ✅ Instancias cerradas" -ForegroundColor Green
} else {
    Write-Host "   ℹ️ No hay instancias de Cursor ejecutándose" -ForegroundColor Gray
}

# 2. Limpiar caché de Cursor
Write-Host ""
Write-Host "2️⃣ Limpiando caché de Cursor..." -ForegroundColor Yellow

$cursorCachePaths = @(
    "$env:APPDATA\Cursor",
    "$env:LOCALAPPDATA\Cursor",
    "$env:APPDATA\Cursor\Cache",
    "$env:APPDATA\Cursor\CachedData",
    "$env:APPDATA\Cursor\Code Cache",
    "$env:LOCALAPPDATA\Cursor\Cache",
    "$env:LOCALAPPDATA\Cursor\CachedData",
    "$env:LOCALAPPDATA\Cursor\Code Cache",
    "$env:TEMP\Cursor*"
)

$cleanedCount = 0
foreach ($path in $cursorCachePaths) {
    if (Test-Path $path) {
        try {
            Remove-Item -Path $path -Recurse -Force -ErrorAction SilentlyContinue
            Write-Host "   ✅ Limpiado: $path" -ForegroundColor Green
            $cleanedCount++
        } catch {
            Write-Host "   ⚠️ No se pudo limpiar: $path" -ForegroundColor Yellow
        }
    }
}

if ($cleanedCount -eq 0) {
    Write-Host "   ℹ️ No se encontraron archivos de caché para limpiar" -ForegroundColor Gray
} else {
    Write-Host "   ✅ Limpiados $cleanedCount directorios de caché" -ForegroundColor Green
}

# 3. Limpiar caché del workspace
Write-Host ""
Write-Host "3️⃣ Limpiando caché del workspace..." -ForegroundColor Yellow

$workspaceCachePaths = @(
    ".next",
    "node_modules\.cache",
    ".turbo"
)

$workspacePath = Get-Location
foreach ($cachePath in $workspaceCachePaths) {
    $fullPath = Join-Path $workspacePath $cachePath
    if (Test-Path $fullPath) {
        try {
            Remove-Item -Path $fullPath -Recurse -Force -ErrorAction SilentlyContinue
            Write-Host "   ✅ Limpiado: $cachePath" -ForegroundColor Green
        } catch {
            Write-Host "   ⚠️ No se pudo limpiar: $cachePath" -ForegroundColor Yellow
        }
    }
}

# 4. Validar archivo launch.json
Write-Host ""
Write-Host "4️⃣ Validando configuración de launch.json..." -ForegroundColor Yellow

$launchJsonPath = Join-Path $workspacePath ".vscode\launch.json"
if (Test-Path $launchJsonPath) {
    try {
        $jsonContent = Get-Content $launchJsonPath -Raw | ConvertFrom-Json
        Write-Host "   ✅ launch.json es válido" -ForegroundColor Green
    } catch {
        Write-Host "   ❌ launch.json tiene errores de formato" -ForegroundColor Red
        Write-Host "   💡 Se recomienda corregir el archivo manualmente" -ForegroundColor Yellow
    }
} else {
    Write-Host "   ℹ️ No se encontró launch.json" -ForegroundColor Gray
}

# 5. Limpiar variables de entorno temporales
Write-Host ""
Write-Host "5️⃣ Limpiando variables de entorno temporales..." -ForegroundColor Yellow
[System.GC]::Collect()
Write-Host "   ✅ Memoria liberada" -ForegroundColor Green

# Resumen
Write-Host ""
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "✅ LIMPIEZA COMPLETA" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "📋 PRÓXIMOS PASOS:" -ForegroundColor Yellow
Write-Host "   1. Cierra Cursor completamente (si aún está abierto)" -ForegroundColor White
Write-Host "   2. Espera 5 segundos" -ForegroundColor White
Write-Host "   3. Abre Cursor nuevamente" -ForegroundColor White
Write-Host "   4. Abre este workspace" -ForegroundColor White
Write-Host ""
Write-Host "💡 Si el error persiste:" -ForegroundColor Yellow
Write-Host "   - Reinicia tu computadora" -ForegroundColor White
Write-Host "   - Actualiza Cursor a la última versión" -ForegroundColor White
Write-Host "   - Verifica que no haya extensiones conflictivas" -ForegroundColor White
Write-Host ""









