# ============================================
# INSTALACION NVM + NODE.JS - ESTRATEGIA SENIOR
# ============================================
# Este script instala NVM (Node Version Manager) para Windows
# y luego instala Node.js LTS usando NVM
# 
# Ventajas:
# - Evita problemas de permisos
# - Permite cambiar versiones facilmente
# - Solucion estandar en la industria
# ============================================

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  INSTALACION NVM + NODE.JS LTS" -ForegroundColor Cyan
Write-Host "  Estrategia de Programador Senior" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar si ya esta instalado NVM
$nvmPath = "$env:ProgramFiles\nvm"
$nvmExists = Test-Path $nvmPath

if ($nvmExists) {
    Write-Host "[INFO] NVM ya esta instalado en: $nvmPath" -ForegroundColor Green
    
    # Intentar usar NVM
    $nvmCmd = Join-Path $nvmPath "nvm.exe"
    if (Test-Path $nvmCmd) {
        Write-Host "[INFO] NVM encontrado. Verificando Node.js instalado..." -ForegroundColor Yellow
        
        # Cargar NVM en la sesion actual
        & $nvmCmd install lts 2>&1 | Out-Null
        & $nvmCmd use lts 2>&1 | Out-Null
        
        # Intentar verificar Node.js
        try {
            $env:Path = "$nvmPath;$env:Path"
            $nodeVersion = & node --version 2>&1
            if ($LASTEXITCODE -eq 0) {
                Write-Host "[OK] Node.js ya esta instalado: $nodeVersion" -ForegroundColor Green
                Write-Host ""
                Write-Host "[OK] Configuracion completa. Puedes usar 'nvm use lts' para activar Node.js" -ForegroundColor Green
                exit 0
            }
        } catch {
            Write-Host "[INFO] Node.js no esta instalado con NVM. Continuando instalacion..." -ForegroundColor Yellow
        }
    }
} else {
    Write-Host "[INFO] NVM no esta instalado. Iniciando instalacion..." -ForegroundColor Yellow
}

# Verificar permisos de administrador
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host ""
    Write-Host "[ADVERTENCIA] Este script requiere permisos de Administrador" -ForegroundColor Yellow
    Write-Host "  Para instalar NVM correctamente, ejecuta:" -ForegroundColor Yellow
    Write-Host "  PowerShell (como Administrador) > .\instalar-nvm-nodejs.ps1" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "  O descarga e instala manualmente desde:" -ForegroundColor Yellow
    Write-Host "  https://github.com/coreybutler/nvm-windows/releases" -ForegroundColor Cyan
    Write-Host ""
    
    $continue = Read-Host "Deseas continuar de todos modos? (S/N)"
    if ($continue -ne "S" -and $continue -ne "s") {
        exit 1
    }
}

# ============================================
# PASO 1: DESCARGAR E INSTALAR NVM
# ============================================
Write-Host ""
Write-Host "[PASO 1] Descargando NVM para Windows..." -ForegroundColor Yellow

$nvmInstallerUrl = "https://github.com/coreybutler/nvm-windows/releases/latest/download/nvm-setup.exe"
$tempDir = $env:TEMP
$nvmInstallerPath = Join-Path $tempDir "nvm-setup.exe"

try {
    Write-Host "  Descargando desde: $nvmInstallerUrl" -ForegroundColor Cyan
    Invoke-WebRequest -Uri $nvmInstallerUrl -OutFile $nvmInstallerPath -UseBasicParsing
    
    if (Test-Path $nvmInstallerPath) {
        Write-Host "  [OK] Descarga completada" -ForegroundColor Green
        Write-Host ""
        Write-Host "[IMPORTANTE] Se abrira el instalador de NVM" -ForegroundColor Yellow
        Write-Host "  Durante la instalacion:" -ForegroundColor Yellow
        Write-Host "  1. Acepta la ubicacion por defecto" -ForegroundColor Cyan
        Write-Host "  2. Acepta instalar Node.js symlink" -ForegroundColor Cyan
        Write-Host "  3. Completa la instalacion" -ForegroundColor Cyan
        Write-Host ""
        
        Read-Host "Presiona Enter cuando estes listo para abrir el instalador..." | Out-Null
        
        # Ejecutar instalador
        Start-Process -FilePath $nvmInstallerPath -Wait
        
        Write-Host ""
        Write-Host "[INFO] Instalador completado. Esperando 5 segundos..." -ForegroundColor Yellow
        Start-Sleep -Seconds 5
        
        # Limpiar archivo temporal
        Remove-Item $nvmInstallerPath -ErrorAction SilentlyContinue
    } else {
        throw "No se pudo descargar el instalador"
    }
} catch {
    Write-Host ""
    Write-Host "[ERROR] No se pudo descargar NVM automaticamente: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "INSTALACION MANUAL:" -ForegroundColor Yellow
    Write-Host "  1. Visita: https://github.com/coreybutler/nvm-windows/releases" -ForegroundColor Cyan
    Write-Host "  2. Descarga: nvm-setup.exe (ultima version)" -ForegroundColor Cyan
    Write-Host "  3. Ejecuta el instalador" -ForegroundColor Cyan
    Write-Host "  4. Luego ejecuta este script nuevamente" -ForegroundColor Cyan
    Write-Host ""
    exit 1
}

# ============================================
# PASO 2: CONFIGURAR NVM Y INSTALAR NODE.JS LTS
# ============================================
Write-Host ""
Write-Host "[PASO 2] Configurando NVM e instalando Node.js LTS..." -ForegroundColor Yellow

# Buscar NVM en ubicaciones comunes
$nvmLocations = @(
    "$env:ProgramFiles\nvm",
    "$env:LOCALAPPDATA\nvm",
    "$env:APPDATA\nvm",
    "$env:USERPROFILE\AppData\Roaming\nvm"
)

$nvmCmd = $null
foreach ($location in $nvmLocations) {
    $testPath = Join-Path $location "nvm.exe"
    if (Test-Path $testPath) {
        $nvmCmd = $testPath
        $nvmPath = $location
        Write-Host "  [OK] NVM encontrado en: $location" -ForegroundColor Green
        break
    }
}

if (-not $nvmCmd) {
    Write-Host ""
    Write-Host "[ERROR] NVM no se encuentra despues de la instalacion" -ForegroundColor Red
    Write-Host "  Por favor, reinicia PowerShell y ejecuta este script nuevamente" -ForegroundColor Yellow
    Write-Host "  O ejecuta manualmente:" -ForegroundColor Yellow
    Write-Host "  nvm install lts" -ForegroundColor Cyan
    Write-Host "  nvm use lts" -ForegroundColor Cyan
    Write-Host ""
    exit 1
}

# Actualizar PATH para incluir NVM
$nvmRoot = Split-Path $nvmCmd -Parent
if (-not ($env:Path -like "*$nvmRoot*")) {
    $env:Path = "$nvmRoot;$env:Path"
}

try {
    # Instalar Node.js LTS
    Write-Host "  Instalando Node.js LTS..." -ForegroundColor Cyan
    $installOutput = & $nvmCmd install lts 2>&1
    
    if ($LASTEXITCODE -eq 0 -or $installOutput -match "already installed") {
        Write-Host "  [OK] Node.js LTS instalado" -ForegroundColor Green
        
        # Activar Node.js LTS
        Write-Host "  Activando Node.js LTS..." -ForegroundColor Cyan
        & $nvmCmd use lts 2>&1 | Out-Null
        
        # Verificar instalacion
        Start-Sleep -Seconds 2
        
        # Actualizar PATH completo
        $env:Path = "$nvmRoot;$env:Path"
        
        # Buscar Node.js en el symlink de NVM
        $nodePaths = @(
            "$nvmRoot",
            "$env:ProgramFiles\nodejs",
            "$env:LOCALAPPDATA\nodejs"
        )
        
        foreach ($path in $nodePaths) {
            $nodeExe = Join-Path $path "node.exe"
            if (Test-Path $nodeExe) {
                $env:Path = "$path;$env:Path"
                break
            }
        }
        
        # Verificar Node.js
        $nodeVersion = & node --version 2>&1
        $npmVersion = & npm --version 2>&1
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host ""
            Write-Host "========================================" -ForegroundColor Green
            Write-Host "  INSTALACION COMPLETADA" -ForegroundColor Green
            Write-Host "========================================" -ForegroundColor Green
            Write-Host ""
            Write-Host "Node.js: $nodeVersion" -ForegroundColor Cyan
            Write-Host "npm: $npmVersion" -ForegroundColor Cyan
            Write-Host ""
            Write-Host "IMPORTANTE:" -ForegroundColor Yellow
            Write-Host "  1. Cierra y vuelve a abrir PowerShell/CMD para que los cambios surtan efecto" -ForegroundColor Cyan
            Write-Host "  2. O ejecuta: nvm use lts (en una nueva terminal)" -ForegroundColor Cyan
            Write-Host "  3. Verifica con: node --version" -ForegroundColor Cyan
            Write-Host "  4. Y luego: npm --version" -ForegroundColor Cyan
            Write-Host ""
        } else {
            Write-Host ""
            Write-Host "[ADVERTENCIA] Node.js esta instalado pero no esta en PATH" -ForegroundColor Yellow
            Write-Host "  Por favor, reinicia PowerShell y ejecuta:" -ForegroundColor Yellow
            Write-Host "  nvm use lts" -ForegroundColor Cyan
            Write-Host ""
        }
    } else {
        Write-Host "  [ERROR] Error instalando Node.js: $installOutput" -ForegroundColor Red
        Write-Host ""
        Write-Host "  Intenta manualmente:" -ForegroundColor Yellow
        Write-Host "  nvm install lts" -ForegroundColor Cyan
        Write-Host "  nvm use lts" -ForegroundColor Cyan
        Write-Host ""
    }
} catch {
    Write-Host ""
    Write-Host "[ERROR] Error durante la configuracion: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "  Intenta manualmente en una nueva terminal:" -ForegroundColor Yellow
    Write-Host "  nvm install lts" -ForegroundColor Cyan
    Write-Host "  nvm use lts" -ForegroundColor Cyan
    Write-Host ""
}
