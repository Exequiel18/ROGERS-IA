# ============================================
# INSTALACIÓN DE DEPENDENCIAS NPM - ROGERS IA
# ============================================
# Script para instalar dependencias del proyecto
# ============================================

[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  INSTALACIÓN DE DEPENDENCIAS NPM" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar Node.js
Write-Host "[PASO 1] Verificando Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  [OK] Node.js: $nodeVersion" -ForegroundColor Green
    } else {
        Write-Host "  [ERROR] Node.js no está instalado" -ForegroundColor Red
        Write-Host "  Ejecuta: .\solucionar-nodejs-definitivo.ps1" -ForegroundColor Yellow
        exit 1
    }
} catch {
    Write-Host "  [ERROR] Node.js no está disponible" -ForegroundColor Red
    Write-Host "  Ejecuta: .\solucionar-nodejs-definitivo.ps1" -ForegroundColor Yellow
    exit 1
}

# Verificar npm
Write-Host ""
Write-Host "[PASO 2] Verificando npm..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  [OK] npm: $npmVersion" -ForegroundColor Green
    } else {
        Write-Host "  [ERROR] npm no está disponible" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "  [ERROR] npm no está disponible" -ForegroundColor Red
    exit 1
}

# Verificar que estamos en el directorio correcto
Write-Host ""
Write-Host "[PASO 3] Verificando directorio del proyecto..." -ForegroundColor Yellow
if (-not (Test-Path "package.json")) {
    Write-Host "  [ERROR] No se encontró package.json" -ForegroundColor Red
    Write-Host "  Asegúrate de estar en el directorio del proyecto" -ForegroundColor Yellow
    exit 1
}
Write-Host "  [OK] package.json encontrado" -ForegroundColor Green

# Limpiar cache npm (opcional pero recomendado)
Write-Host ""
Write-Host "[PASO 4] Limpiando cache npm..." -ForegroundColor Yellow
try {
    npm cache clean --force 2>&1 | Out-Null
    Write-Host "  [OK] Cache limpiado" -ForegroundColor Green
} catch {
    Write-Host "  [WARN] No se pudo limpiar el cache (continuando...)" -ForegroundColor Yellow
}

# Instalar dependencias
Write-Host ""
Write-Host "[PASO 5] Instalando dependencias..." -ForegroundColor Yellow
Write-Host "  Esto puede tardar varios minutos..." -ForegroundColor Gray
Write-Host ""

try {
    npm install
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "  [OK] Dependencias instaladas correctamente" -ForegroundColor Green
        
        # Verificar vulnerabilidades
        Write-Host ""
        Write-Host "[PASO 6] Verificando vulnerabilidades..." -ForegroundColor Yellow
        $auditResult = npm audit --json 2>&1 | ConvertFrom-Json
        
        if ($auditResult.metadata.vulnerabilities.total -gt 0) {
            Write-Host "  [ADVERTENCIA] Se encontraron vulnerabilidades:" -ForegroundColor Yellow
            Write-Host "    - Críticas: $($auditResult.metadata.vulnerabilities.critical)" -ForegroundColor $(if ($auditResult.metadata.vulnerabilities.critical -gt 0) { "Red" } else { "Gray" })
            Write-Host "    - Altas: $($auditResult.metadata.vulnerabilities.high)" -ForegroundColor $(if ($auditResult.metadata.vulnerabilities.high -gt 0) { "Yellow" } else { "Gray" })
            Write-Host "    - Moderadas: $($auditResult.metadata.vulnerabilities.moderate)" -ForegroundColor Gray
            Write-Host "    - Bajas: $($auditResult.metadata.vulnerabilities.low)" -ForegroundColor Gray
            Write-Host ""
            Write-Host "  Para corregir automáticamente:" -ForegroundColor Cyan
            Write-Host "    npm audit fix" -ForegroundColor White
            Write-Host "    (o npm audit fix --force para cambios que pueden romper compatibilidad)" -ForegroundColor White
        } else {
            Write-Host "  [OK] No se encontraron vulnerabilidades" -ForegroundColor Green
        }
        
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Cyan
        Write-Host "  ✅ INSTALACIÓN COMPLETADA" -ForegroundColor Green
        Write-Host "========================================" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "Puedes ejecutar el proyecto con:" -ForegroundColor White
        Write-Host "  npm run dev" -ForegroundColor Cyan
        Write-Host ""
        
    } else {
        Write-Host ""
        Write-Host "  [ERROR] La instalación falló" -ForegroundColor Red
        Write-Host "  Revisa los mensajes de error arriba" -ForegroundColor Yellow
        exit 1
    }
} catch {
    Write-Host ""
    Write-Host "  [ERROR] Error durante la instalación: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "SOLUCIONES SUGERIDAS:" -ForegroundColor Cyan
    Write-Host "  1. Verifica tu conexión a internet" -ForegroundColor White
    Write-Host "  2. Ejecuta: npm cache clean --force" -ForegroundColor White
    Write-Host "  3. Intenta de nuevo: npm install" -ForegroundColor White
    Write-Host "  4. Si persiste, elimina node_modules y package-lock.json y vuelve a intentar" -ForegroundColor White
    exit 1
}

Write-Host ""
Write-Host "Presiona cualquier tecla para salir..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")


