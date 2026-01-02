# ============================================
# SOLUCIÓN DEFINITIVA NODE.JS - ROGERS IA
# ============================================
# Este script resuelve TODOS los problemas de Node.js:
# - Desinstala versiones corruptas
# - Limpia PATH
# - Instala Node.js LTS automáticamente
# - Configura PATH correctamente
# ============================================

[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  SOLUCIÓN DEFINITIVA NODE.JS" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar permisos
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "[ADVERTENCIA] No se ejecuta como Administrador" -ForegroundColor Yellow
    Write-Host "  Algunas operaciones pueden requerir permisos elevados" -ForegroundColor Yellow
    Write-Host ""
}

# ============================================
# PASO 1: BUSCAR Y ELIMINAR INSTALACIONES EXISTENTES
# ============================================
Write-Host "[PASO 1] Buscando instalaciones existentes..." -ForegroundColor Yellow

$nodeLocations = @(
    "C:\Program Files\nodejs",
    "C:\Program Files (x86)\nodejs",
    "$env:LOCALAPPDATA\Programs\nodejs",
    "$env:ProgramFiles\nodejs",
    "${env:ProgramFiles(x86)}\nodejs",
    "$env:USERPROFILE\AppData\Local\Programs\nodejs",
    "C:\nodejs",
    "C:\node"
)

$foundInstallations = @()

foreach ($location in $nodeLocations) {
    if (Test-Path $location) {
        $nodeExe = Join-Path $location "node.exe"
        if (Test-Path $nodeExe) {
            Write-Host "  [ENCONTRADO] $location" -ForegroundColor Cyan
            $foundInstallations += $location
        }
    }
}

# Desinstalar con winget si está disponible
$wingetAvailable = $false
try {
    $wingetVersion = winget --version 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) {
        $wingetAvailable = $true
        Write-Host "  [OK] winget disponible" -ForegroundColor Green
        
        if ($foundInstallations.Count -gt 0) {
            Write-Host "  Desinstalando versiones existentes con winget..." -ForegroundColor Yellow
            winget uninstall OpenJS.NodeJS --silent 2>&1 | Out-Null
            winget uninstall OpenJS.NodeJS.LTS --silent 2>&1 | Out-Null
            Start-Sleep -Seconds 2
        }
    }
} catch {
    Write-Host "  [INFO] winget no disponible" -ForegroundColor Gray
}

# Eliminar carpetas encontradas
if ($foundInstallations.Count -gt 0) {
    Write-Host "  Eliminando carpetas de Node.js..." -ForegroundColor Yellow
    foreach ($location in $foundInstallations) {
        if (Test-Path $location) {
            try {
                Remove-Item -Path $location -Recurse -Force -ErrorAction SilentlyContinue
                Write-Host "    [OK] Eliminado: $location" -ForegroundColor Green
            } catch {
                Write-Host "    [WARN] No se pudo eliminar: $location" -ForegroundColor Yellow
            }
        }
    }
}

# Limpiar cache npm
$npmPaths = @(
    "$env:APPDATA\npm",
    "$env:USERPROFILE\AppData\Roaming\npm",
    "$env:LOCALAPPDATA\npm-cache"
)

Write-Host "  Limpiando cache npm..." -ForegroundColor Yellow
foreach ($path in $npmPaths) {
    if (Test-Path $path) {
        try {
            Remove-Item -Path $path -Recurse -Force -ErrorAction SilentlyContinue
            Write-Host "    [OK] Limpiado: $path" -ForegroundColor Green
        } catch {
            Write-Host "    [WARN] No se pudo limpiar: $path" -ForegroundColor Yellow
        }
    }
}

# ============================================
# PASO 2: LIMPIAR PATH
# ============================================
Write-Host ""
Write-Host "[PASO 2] Limpiando PATH..." -ForegroundColor Yellow

$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
$machinePath = [Environment]::GetEnvironmentVariable("Path", "Machine")

$pathsToRemove = @()
foreach ($location in $nodeLocations) {
    if ($userPath -like "*$location*") {
        $pathsToRemove += $location
    }
    if ($machinePath -like "*$location*") {
        $pathsToRemove += $location
    }
}

if ($pathsToRemove.Count -gt 0) {
    Write-Host "  Eliminando rutas de Node.js del PATH..." -ForegroundColor Yellow
    
    if ($userPath) {
        $newUserPath = $userPath
        foreach ($path in $pathsToRemove) {
            $newUserPath = $newUserPath -replace [regex]::Escape($path), ""
            $newUserPath = $newUserPath -replace ";;", ";"
            $newUserPath = $newUserPath.Trim(';')
        }
        try {
            [Environment]::SetEnvironmentVariable("Path", $newUserPath, "User")
            Write-Host "    [OK] PATH del usuario limpiado" -ForegroundColor Green
        } catch {
            Write-Host "    [WARN] No se pudo limpiar PATH del usuario" -ForegroundColor Yellow
        }
    }
    
    if ($isAdmin -and $machinePath) {
        $newMachinePath = $machinePath
        foreach ($path in $pathsToRemove) {
            $newMachinePath = $newMachinePath -replace [regex]::Escape($path), ""
            $newMachinePath = $newMachinePath -replace ";;", ";"
            $newMachinePath = $newMachinePath.Trim(';')
        }
        try {
            [Environment]::SetEnvironmentVariable("Path", $newMachinePath, "Machine")
            Write-Host "    [OK] PATH del sistema limpiado" -ForegroundColor Green
        } catch {
            Write-Host "    [WARN] No se pudo limpiar PATH del sistema" -ForegroundColor Yellow
        }
    }
} else {
    Write-Host "  [INFO] No se encontraron rutas de Node.js en PATH" -ForegroundColor Gray
}

# ============================================
# PASO 3: INSTALAR NODE.JS LTS
# ============================================
Write-Host ""
Write-Host "[PASO 3] Instalando Node.js LTS..." -ForegroundColor Yellow

$nodeInstalled = $false
$nodePath = $null

# Método 1: Intentar con winget
if ($wingetAvailable) {
    Write-Host "  Intentando instalación con winget..." -ForegroundColor Cyan
    try {
        winget install OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements --silent 2>&1 | Out-Null
        Write-Host "    [OK] Instalación con winget completada" -ForegroundColor Green
        Start-Sleep -Seconds 5
        
        # Buscar Node.js instalado
        foreach ($location in $nodeLocations) {
            $nodeExe = Join-Path $location "node.exe"
            if (Test-Path $nodeExe) {
                $nodePath = $location
                $nodeInstalled = $true
                break
            }
        }
    } catch {
        Write-Host "    [WARN] Error con winget, intentando método alternativo..." -ForegroundColor Yellow
    }
}

# Método 2: Descargar e instalar directamente
if (-not $nodeInstalled) {
    Write-Host "  Descargando Node.js LTS desde nodejs.org..." -ForegroundColor Cyan
    
    $tempDir = $env:TEMP
    $installerPath = Join-Path $tempDir "nodejs-installer.msi"
    
    try {
        # Obtener la última versión LTS
        $response = Invoke-RestMethod -Uri "https://nodejs.org/dist/index.json" -UseBasicParsing -TimeoutSec 30
        $ltsVersion = ($response | Where-Object { $_.lts -ne $false } | Select-Object -First 1)
        
        if (-not $ltsVersion) {
            $version = "20.11.0"
        } else {
            $version = $ltsVersion.version.TrimStart('v')
        }
        
        $arch = if ([Environment]::Is64BitOperatingSystem) { "x64" } else { "x86" }
        $downloadUrl = "https://nodejs.org/dist/v$version/node-v$version-$arch.msi"
        
        Write-Host "    Descargando versión $version ($arch)..." -ForegroundColor Gray
        
        # Descargar
        Invoke-WebRequest -Uri $downloadUrl -OutFile $installerPath -UseBasicParsing -TimeoutSec 120
        Write-Host "    [OK] Descarga completada" -ForegroundColor Green
        
        # Instalar
        Write-Host "    Instalando Node.js (esto puede tardar un momento)..." -ForegroundColor Gray
        $installArgs = "/i `"$installerPath`" /quiet /norestart"
        $process = Start-Process -FilePath "msiexec.exe" -ArgumentList $installArgs -Wait -PassThru -NoNewWindow
        
        Start-Sleep -Seconds 5
        
        # Limpiar instalador
        if (Test-Path $installerPath) {
            Remove-Item $installerPath -Force -ErrorAction SilentlyContinue
        }
        
        if ($process.ExitCode -eq 0 -or $process.ExitCode -eq 3010) {
            Write-Host "    [OK] Instalación completada" -ForegroundColor Green
            
            # Buscar Node.js instalado
            Start-Sleep -Seconds 3
            foreach ($location in $nodeLocations) {
                $nodeExe = Join-Path $location "node.exe"
                if (Test-Path $nodeExe) {
                    $nodePath = $location
                    $nodeInstalled = $true
                    break
                }
            }
        } else {
            Write-Host "    [ERROR] La instalación falló con código: $($process.ExitCode)" -ForegroundColor Red
        }
    } catch {
        Write-Host "    [ERROR] Error durante la instalación: $_" -ForegroundColor Red
    }
}

# ============================================
# PASO 4: CONFIGURAR PATH
# ============================================
if ($nodeInstalled -and $nodePath) {
    Write-Host ""
    Write-Host "[PASO 4] Configurando PATH..." -ForegroundColor Yellow
    Write-Host "  Node.js encontrado en: $nodePath" -ForegroundColor Cyan
    
    # Agregar al PATH del usuario
    $userPath = [Environment]::GetEnvironmentVariable("Path", "User")
    if ($userPath -notlike "*$nodePath*") {
        try {
            $newUserPath = if ($userPath) { "$userPath;$nodePath" } else { $nodePath }
            [Environment]::SetEnvironmentVariable("Path", $newUserPath, "User")
            Write-Host "    [OK] Agregado al PATH del usuario" -ForegroundColor Green
        } catch {
            Write-Host "    [WARN] No se pudo agregar al PATH del usuario" -ForegroundColor Yellow
        }
    } else {
        Write-Host "    [OK] Ya está en PATH del usuario" -ForegroundColor Green
    }
    
    # Agregar al PATH del sistema (si es admin)
    if ($isAdmin) {
        $machinePath = [Environment]::GetEnvironmentVariable("Path", "Machine")
        if ($machinePath -notlike "*$nodePath*") {
            try {
                $newMachinePath = if ($machinePath) { "$machinePath;$nodePath" } else { $nodePath }
                [Environment]::SetEnvironmentVariable("Path", $newMachinePath, "Machine")
                Write-Host "    [OK] Agregado al PATH del sistema" -ForegroundColor Green
            } catch {
                Write-Host "    [WARN] No se pudo agregar al PATH del sistema" -ForegroundColor Yellow
            }
        } else {
            Write-Host "    [OK] Ya está en PATH del sistema" -ForegroundColor Green
        }
    }
    
    # Actualizar PATH en sesión actual
    $machinePath = [System.Environment]::GetEnvironmentVariable("Path", "Machine")
    $userPath = [System.Environment]::GetEnvironmentVariable("Path", "User")
    $env:Path = "$machinePath;$userPath"
    
    if ($env:Path -notlike "*$nodePath*") {
        $env:Path = "$env:Path;$nodePath"
    }
    
} else {
    Write-Host ""
    Write-Host "[ERROR] Node.js no se pudo instalar automáticamente" -ForegroundColor Red
    Write-Host ""
    Write-Host "INSTRUCCIONES MANUALES:" -ForegroundColor Cyan
    Write-Host "  1. Abre tu navegador" -ForegroundColor White
    Write-Host "  2. Ve a: https://nodejs.org/" -ForegroundColor White
    Write-Host "  3. Descarga la versión LTS (Long Term Support)" -ForegroundColor White
    Write-Host "  4. Ejecuta el instalador .msi" -ForegroundColor White
    Write-Host "  5. Asegúrate de marcar 'Add to PATH' durante la instalación" -ForegroundColor White
    Write-Host "  6. Reinicia Cursor/VS Code después de instalar" -ForegroundColor White
    Write-Host ""
    Write-Host "Presiona cualquier tecla para salir..."
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    exit 1
}

# ============================================
# PASO 5: VERIFICAR INSTALACIÓN
# ============================================
Write-Host ""
Write-Host "[PASO 5] Verificando instalación..." -ForegroundColor Yellow

$nodeWorks = $false
$npmWorks = $false

# Verificar Node.js
try {
    $nodeVersion = & "$nodePath\node.exe" --version 2>&1
    if ($LASTEXITCODE -eq 0 -and $nodeVersion -notlike "*error*") {
        Write-Host "  [OK] Node.js versión: $nodeVersion" -ForegroundColor Green
        $nodeWorks = $true
    }
} catch {
    Write-Host "  [WARN] No se pudo verificar Node.js" -ForegroundColor Yellow
}

# Verificar npm
try {
    $npmPath = Join-Path $nodePath "npm.cmd"
    if (Test-Path $npmPath) {
        $npmVersion = & $npmPath --version 2>&1
        if ($LASTEXITCODE -eq 0 -and $npmVersion -notlike "*error*") {
            Write-Host "  [OK] npm versión: $npmVersion" -ForegroundColor Green
            $npmWorks = $true
        }
    }
} catch {
    Write-Host "  [WARN] No se pudo verificar npm" -ForegroundColor Yellow
}

# Intentar con comandos directos (después de actualizar PATH)
Start-Sleep -Seconds 2
try {
    $nodeVersion = node --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  [OK] Node.js funciona desde PATH: $nodeVersion" -ForegroundColor Green
        $nodeWorks = $true
    }
} catch {}

try {
    $npmVersion = npm --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  [OK] npm funciona desde PATH: $npmVersion" -ForegroundColor Green
        $npmWorks = $true
    }
} catch {}

# ============================================
# RESULTADO FINAL
# ============================================
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
if ($nodeWorks -and $npmWorks) {
    Write-Host "  ✅ NODE.JS INSTALADO Y FUNCIONANDO" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Node.js está listo para usar." -ForegroundColor Green
    Write-Host ""
    Write-Host "IMPORTANTE:" -ForegroundColor Yellow
    Write-Host "  - Cierra y vuelve a abrir Cursor/VS Code" -ForegroundColor White
    Write-Host "  - O reinicia tu terminal PowerShell" -ForegroundColor White
    Write-Host "  - Luego verifica con: node --version" -ForegroundColor White
} else {
    Write-Host "  ⚠ INSTALACIÓN COMPLETADA CON ADVERTENCIAS" -ForegroundColor Yellow
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Node.js se instaló pero puede requerir reiniciar:" -ForegroundColor Yellow
    Write-Host "  1. Cierra Cursor/VS Code COMPLETAMENTE" -ForegroundColor White
    Write-Host "  2. Ábrelo de nuevo" -ForegroundColor White
    Write-Host "  3. Ejecuta: node --version" -ForegroundColor White
}

Write-Host ""
Write-Host "Presiona cualquier tecla para salir..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")









