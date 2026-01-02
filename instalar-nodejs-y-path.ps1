# Script para instalar Node.js y agregarlo al PATH permanentemente
# Intenta primero sin administrador, luego solicita permisos si es necesario

Write-Host "=== Configuración de Node.js y PATH ===" -ForegroundColor Cyan
Write-Host ""

# Verificar si se ejecuta como administrador
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if ($isAdmin) {
    Write-Host "✓ Ejecutándose con permisos de Administrador" -ForegroundColor Green
} else {
    Write-Host "⚠ Ejecutándose sin permisos de Administrador" -ForegroundColor Yellow
    Write-Host "  Intentando agregar al PATH del usuario primero..." -ForegroundColor Yellow
}

# Función para buscar Node.js
function Find-NodeJS {
    $locations = @(
        "C:\Program Files\nodejs",
        "C:\Program Files (x86)\nodejs",
        "$env:LOCALAPPDATA\Programs\nodejs",
        "$env:ProgramFiles\nodejs",
        "${env:ProgramFiles(x86)}\nodejs",
        "$env:USERPROFILE\AppData\Local\Programs\nodejs",
        "$env:APPDATA\npm",
        "$env:USERPROFILE\AppData\Roaming\npm"
    )
    
    Write-Host "Buscando Node.js en ubicaciones comunes..." -ForegroundColor Yellow
    
    foreach ($location in $locations) {
        if (Test-Path $location) {
            $nodePath = Join-Path $location "node.exe"
            if (Test-Path $nodePath) {
                Write-Host "✓ Node.js encontrado en: $location" -ForegroundColor Green
                return $location
            }
        }
    }
    
    # Buscar recursivamente en AppData del usuario (más lento pero más completo)
    Write-Host "Buscando en AppData del usuario..." -ForegroundColor Yellow
    $appDataNode = Get-ChildItem -Path "$env:LOCALAPPDATA" -Filter "node.exe" -Recurse -ErrorAction SilentlyContinue -Depth 4 | Select-Object -First 1
    if ($appDataNode) {
        $foundPath = Split-Path $appDataNode.FullName -Parent
        Write-Host "✓ Node.js encontrado en: $foundPath" -ForegroundColor Green
        return $foundPath
    }
    
    # Buscar en Program Files recursivamente
    Write-Host "Buscando en Program Files..." -ForegroundColor Yellow
    $programFilesNode = Get-ChildItem -Path "$env:ProgramFiles" -Filter "node.exe" -Recurse -ErrorAction SilentlyContinue -Depth 2 | Select-Object -First 1
    if ($programFilesNode) {
        $foundPath = Split-Path $programFilesNode.FullName -Parent
        Write-Host "✓ Node.js encontrado en: $foundPath" -ForegroundColor Green
        return $foundPath
    }
    
    return $null
}

# Buscar Node.js
Write-Host "`nBuscando Node.js instalado..." -ForegroundColor Yellow
$nodePath = Find-NodeJS

if (-not $nodePath) {
    Write-Host "Node.js no encontrado. Necesitas instalarlo primero." -ForegroundColor Red
    Write-Host ""
    Write-Host "Opciones:" -ForegroundColor Cyan
    Write-Host "1. Descargar e instalar desde: https://nodejs.org/" -ForegroundColor Yellow
    Write-Host "2. Instalar usando winget (si está disponible):" -ForegroundColor Yellow
    Write-Host "   winget install OpenJS.NodeJS.LTS" -ForegroundColor White
    Write-Host ""
    
    $installChoice = Read-Host "¿Quieres intentar instalar Node.js usando winget ahora? (S/N)"
    
    if ($installChoice -eq "S" -or $installChoice -eq "s") {
        Write-Host "Instalando Node.js con winget..." -ForegroundColor Yellow
        try {
            winget install OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
            Write-Host "Instalación completada. Reiniciando búsqueda..." -ForegroundColor Green
            Start-Sleep -Seconds 3
            $nodePath = Find-NodeJS
        } catch {
            Write-Host "Error al instalar con winget. Por favor instala Node.js manualmente desde nodejs.org" -ForegroundColor Red
            exit 1
        }
    } else {
        Write-Host "Por favor instala Node.js manualmente y vuelve a ejecutar este script." -ForegroundColor Yellow
        exit 1
    }
}

if (-not $nodePath) {
    Write-Host "ERROR: Node.js aún no se encuentra. Por favor instálalo manualmente." -ForegroundColor Red
    exit 1
}

# Agregar al PATH
Write-Host "`nAgregando Node.js al PATH..." -ForegroundColor Yellow

$pathAdded = $false

# Primero intentar agregar al PATH del usuario (no requiere admin)
$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
if ($userPath -notlike "*$nodePath*") {
    try {
        $newUserPath = if ($userPath) { "$userPath;$nodePath" } else { $nodePath }
        [Environment]::SetEnvironmentVariable("Path", $newUserPath, "User")
        Write-Host "✓ Node.js agregado al PATH del usuario" -ForegroundColor Green
        $pathAdded = $true
    } catch {
        Write-Host "⚠ No se pudo agregar al PATH del usuario: $_" -ForegroundColor Yellow
    }
} else {
    Write-Host "✓ Node.js ya está en el PATH del usuario" -ForegroundColor Green
    $pathAdded = $true
}

# Si tenemos permisos de admin, también agregar al PATH del sistema
if ($isAdmin) {
    $currentPath = [Environment]::GetEnvironmentVariable("Path", "Machine")
    if ($currentPath -notlike "*$nodePath*") {
        try {
            $newPath = $currentPath + ";$nodePath"
            [Environment]::SetEnvironmentVariable("Path", $newPath, "Machine")
            Write-Host "✓ Node.js agregado al PATH del sistema" -ForegroundColor Green
        } catch {
            Write-Host "⚠ No se pudo agregar al PATH del sistema: $_" -ForegroundColor Yellow
        }
    } else {
        Write-Host "✓ Node.js ya está en el PATH del sistema" -ForegroundColor Green
    }
} else {
    if (-not $pathAdded) {
        Write-Host "" -ForegroundColor Yellow
        Write-Host "⚠ Para agregar al PATH del sistema, ejecuta este script como Administrador" -ForegroundColor Yellow
        Write-Host "  Click derecho en PowerShell > Ejecutar como Administrador" -ForegroundColor Yellow
    }
}

# Actualizar PATH en la sesión actual inmediatamente
$machinePath = [System.Environment]::GetEnvironmentVariable("Path", "Machine")
$userPath = [System.Environment]::GetEnvironmentVariable("Path", "User")
$env:Path = "$machinePath;$userPath"

# Asegurar que nodePath esté en el PATH de esta sesión
if ($env:Path -notlike "*$nodePath*") {
    $env:Path = "$env:Path;$nodePath"
    Write-Host "✓ PATH actualizado en la sesión actual" -ForegroundColor Green
}

Write-Host "`n=== Configuración completada ===" -ForegroundColor Green
Write-Host ""
Write-Host "Verificando instalación..." -ForegroundColor Yellow

# Verificar que funciona
$nodeWorks = $false
$npmWorks = $false

try {
    # Intentar con el PATH actualizado primero
    $nodeVersion = & node --version 2>&1
    if ($LASTEXITCODE -eq 0 -and $nodeVersion -notlike "*error*") {
        Write-Host "✓ Node.js versión: $nodeVersion" -ForegroundColor Green
        $nodeWorks = $true
    } else {
        throw "Node no disponible en PATH"
    }
} catch {
    # Si falla, intentar con la ruta completa
    try {
        $nodeVersion = & "$nodePath\node.exe" --version
        Write-Host "✓ Node.js versión: $nodeVersion (desde ruta completa)" -ForegroundColor Green
        $nodeWorks = $true
    } catch {
        Write-Host "⚠ No se pudo verificar Node.js. Reinicia tu terminal." -ForegroundColor Yellow
    }
}

try {
    $npmVersion = & npm --version 2>&1
    if ($LASTEXITCODE -eq 0 -and $npmVersion -notlike "*error*") {
        Write-Host "✓ npm versión: $npmVersion" -ForegroundColor Green
        $npmWorks = $true
    } else {
        throw "npm no disponible en PATH"
    }
} catch {
    # Si falla, intentar con la ruta completa
    try {
        $npmPath = Join-Path $nodePath "npm.cmd"
        if (Test-Path $npmPath) {
            $npmVersion = & $npmPath --version
            Write-Host "✓ npm versión: $npmVersion (desde ruta completa)" -ForegroundColor Green
            $npmWorks = $true
        }
    } catch {
        Write-Host "⚠ No se pudo verificar npm. Reinicia tu terminal." -ForegroundColor Yellow
    }
}

Write-Host ""

if ($nodeWorks -and $npmWorks) {
    Write-Host "✅ ¡Node.js y npm están funcionando correctamente!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Puedes usar 'node' y 'npm' en esta terminal ahora mismo." -ForegroundColor Cyan
    Write-Host "Para otras terminales, ciérralas y ábrelas nuevamente." -ForegroundColor Yellow
} else {
    Write-Host "⚠ IMPORTANTE: Cierra y vuelve a abrir PowerShell/CMD para que los cambios surtan efecto." -ForegroundColor Yellow
    Write-Host "O reinicia tu terminal/IDE completamente." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Presiona cualquier tecla para salir..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

