# Script completo para desinstalar e instalar Node.js limpio
# Ejecutar como Administrador para mejor resultado

[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  REINSTALACION COMPLETA DE NODE.JS" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar permisos de administrador
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "[ADVERTENCIA] No se ejecuta como Administrador" -ForegroundColor Yellow
    Write-Host "  Algunas operaciones pueden requerir permisos elevados" -ForegroundColor Yellow
    Write-Host ""
}

# PASO 1: Buscar instalaciones existentes
Write-Host "[PASO 1] Buscando instalaciones existentes de Node.js..." -ForegroundColor Yellow

$nodeLocations = @(
    "C:\Program Files\nodejs",
    "C:\Program Files (x86)\nodejs",
    "$env:LOCALAPPDATA\Programs\nodejs",
    "$env:ProgramFiles\nodejs",
    "${env:ProgramFiles(x86)}\nodejs",
    "$env:USERPROFILE\AppData\Local\Programs\nodejs"
)

$foundInstallations = @()

foreach ($location in $nodeLocations) {
    if (Test-Path $location) {
        $nodeExe = Join-Path $location "node.exe"
        if (Test-Path $nodeExe) {
            Write-Host "  [OK] Encontrado: $location" -ForegroundColor Green
            $foundInstallations += $location
        }
    }
}

# Buscar en registro
Write-Host ""
Write-Host "Buscando en registro de Windows..." -ForegroundColor Yellow

try {
    $installedPrograms = Get-ItemProperty "HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*" -ErrorAction SilentlyContinue | 
        Where-Object { $_.DisplayName -like "*Node.js*" }
    
    if ($installedPrograms) {
        Write-Host "  [OK] Encontrado en registro:" -ForegroundColor Green
        foreach ($program in $installedPrograms) {
            Write-Host "    - $($program.DisplayName) (v$($program.DisplayVersion))" -ForegroundColor Cyan
        }
    } else {
        Write-Host "  [INFO] No se encontro Node.js en el registro" -ForegroundColor Gray
    }
} catch {
    Write-Host "  [WARN] No se pudo acceder al registro" -ForegroundColor Yellow
}

# PASO 2: Desinstalar
Write-Host ""
Write-Host "[PASO 2] Desinstalando Node.js..." -ForegroundColor Yellow

$wingetAvailable = $false
try {
    $wingetVersion = winget --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        $wingetAvailable = $true
        Write-Host "  [OK] winget disponible" -ForegroundColor Green
    }
} catch {
    Write-Host "  [INFO] winget no disponible" -ForegroundColor Gray
}

if ($wingetAvailable) {
    Write-Host "  Desinstalando Node.js con winget..." -ForegroundColor Yellow
    try {
        winget uninstall OpenJS.NodeJS --silent 2>&1 | Out-Null
        winget uninstall OpenJS.NodeJS.LTS --silent 2>&1 | Out-Null
        Write-Host "  [OK] Desinstalacion con winget completada" -ForegroundColor Green
    } catch {
        Write-Host "  [WARN] Error al desinstalar con winget" -ForegroundColor Yellow
    }
}

# PASO 3: Limpiar carpetas
Write-Host ""
Write-Host "[PASO 3] Limpiando carpetas de Node.js..." -ForegroundColor Yellow

foreach ($location in $foundInstallations) {
    if (Test-Path $location) {
        Write-Host "  Eliminando: $location" -ForegroundColor Yellow
        try {
            Remove-Item -Path $location -Recurse -Force -ErrorAction Stop
            Write-Host "    [OK] Eliminado" -ForegroundColor Green
        } catch {
            Write-Host "    [WARN] No se pudo eliminar: $_" -ForegroundColor Yellow
        }
    }
}

# PASO 4: Limpiar cache npm
Write-Host ""
Write-Host "[PASO 4] Limpiando cache y carpetas de usuario..." -ForegroundColor Yellow

$npmPaths = @(
    "$env:APPDATA\npm",
    "$env:USERPROFILE\AppData\Roaming\npm",
    "$env:LOCALAPPDATA\npm-cache"
)

foreach ($path in $npmPaths) {
    if (Test-Path $path) {
        Write-Host "  Limpiando: $path" -ForegroundColor Yellow
        try {
            Remove-Item -Path $path -Recurse -Force -ErrorAction SilentlyContinue
            Write-Host "    [OK] Limpiado" -ForegroundColor Green
        } catch {
            Write-Host "    [WARN] No se pudo limpiar" -ForegroundColor Yellow
        }
    }
}

# PASO 5: Limpiar PATH
Write-Host ""
Write-Host "[PASO 5] Limpiando PATH..." -ForegroundColor Yellow

$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
$machinePath = [Environment]::GetEnvironmentVariable("Path", "Machine")

$pathsToRemove = @()
foreach ($location in $foundInstallations) {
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

# PASO 6: Instalar Node.js LTS
Write-Host ""
Write-Host "[PASO 6] Instalando Node.js LTS..." -ForegroundColor Yellow

if ($wingetAvailable) {
    Write-Host "  Instalando con winget..." -ForegroundColor Yellow
    try {
        winget install OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements --silent
        Write-Host "  [OK] Instalacion completada" -ForegroundColor Green
        Start-Sleep -Seconds 3
    } catch {
        Write-Host "  [ERROR] Error al instalar con winget" -ForegroundColor Red
        $wingetAvailable = $false
    }
}

if (-not $wingetAvailable) {
    Write-Host ""
    Write-Host "  [INFO] winget no disponible o fallo" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  INSTRUCCIONES MANUALES:" -ForegroundColor Cyan
    Write-Host "  1. Abre tu navegador" -ForegroundColor White
    Write-Host "  2. Ve a: https://nodejs.org/" -ForegroundColor White
    Write-Host "  3. Descarga la version LTS (Long Term Support)" -ForegroundColor White
    Write-Host "  4. Ejecuta el instalador .msi" -ForegroundColor White
    Write-Host "  5. Asegurate de marcar 'Add to PATH' durante la instalacion" -ForegroundColor White
    Write-Host ""
    Write-Host "  Presiona cualquier tecla despues de instalar Node.js..." -ForegroundColor Yellow
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
}

# PASO 7: Verificar instalacion
Write-Host ""
Write-Host "[PASO 7] Verificando instalacion..." -ForegroundColor Yellow

$machinePath = [System.Environment]::GetEnvironmentVariable("Path", "Machine")
$userPath = [System.Environment]::GetEnvironmentVariable("Path", "User")
$env:Path = "$machinePath;$userPath"

$nodePath = $null
$nodeLocations = @(
    "C:\Program Files\nodejs",
    "C:\Program Files (x86)\nodejs",
    "$env:LOCALAPPDATA\Programs\nodejs"
)

foreach ($location in $nodeLocations) {
    $nodeExe = Join-Path $location "node.exe"
    if (Test-Path $nodeExe) {
        $nodePath = $location
        $env:Path = "$env:Path;$nodePath"
        break
    }
}

if ($nodePath) {
    Write-Host "  [OK] Node.js encontrado en: $nodePath" -ForegroundColor Green
    
    try {
        $nodeVersion = & "$nodePath\node.exe" --version
        Write-Host "  [OK] Node.js version: $nodeVersion" -ForegroundColor Green
    } catch {
        Write-Host "  [WARN] No se pudo obtener version" -ForegroundColor Yellow
    }
    
    try {
        $npmPath = Join-Path $nodePath "npm.cmd"
        if (Test-Path $npmPath) {
            $npmVersion = & $npmPath --version
            Write-Host "  [OK] npm version: $npmVersion" -ForegroundColor Green
        }
    } catch {
        Write-Host "  [WARN] No se pudo verificar npm" -ForegroundColor Yellow
    }
    
    $userPath = [Environment]::GetEnvironmentVariable("Path", "User")
    if ($userPath -notlike "*$nodePath*") {
        Write-Host ""
        Write-Host "  Agregando Node.js al PATH..." -ForegroundColor Yellow
        try {
            $newUserPath = if ($userPath) { "$userPath;$nodePath" } else { $nodePath }
            [Environment]::SetEnvironmentVariable("Path", $newUserPath, "User")
            Write-Host "    [OK] Agregado al PATH del usuario" -ForegroundColor Green
        } catch {
            Write-Host "    [WARN] No se pudo agregar al PATH" -ForegroundColor Yellow
        }
    }
} else {
    Write-Host "  [ERROR] Node.js no encontrado despues de la instalacion" -ForegroundColor Red
    Write-Host "  Por favor, instala Node.js manualmente desde https://nodejs.org/" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  INSTALACION COMPLETADA" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "IMPORTANTE:" -ForegroundColor Yellow
Write-Host "  - Cierra y vuelve a abrir todas las terminales" -ForegroundColor White
Write-Host "  - Reinicia VS Code/Cursor si esta abierto" -ForegroundColor White
Write-Host "  - Luego verifica con: node --version" -ForegroundColor White
Write-Host ""
Write-Host "Presiona cualquier tecla para salir..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
