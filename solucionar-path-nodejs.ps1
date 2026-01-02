# Script Rápido para Solucionar PATH de Node.js
# No requiere administrador (intenta primero con PATH de usuario)

Write-Host "🔧 Solucionando PATH de Node.js..." -ForegroundColor Cyan
Write-Host ""

# Buscar Node.js
$nodePath = $null
$locations = @(
    "C:\Program Files\nodejs",
    "C:\Program Files (x86)\nodejs",
    "$env:LOCALAPPDATA\Programs\nodejs",
    "$env:ProgramFiles\nodejs",
    "${env:ProgramFiles(x86)}\nodejs"
)

Write-Host "Buscando Node.js..." -ForegroundColor Yellow
foreach ($location in $locations) {
    $nodeExe = Join-Path $location "node.exe"
    if (Test-Path $nodeExe) {
        $nodePath = $location
        Write-Host "✓ Encontrado: $nodePath" -ForegroundColor Green
        break
    }
}

# Si no se encuentra, buscar recursivamente
if (-not $nodePath) {
    Write-Host "Buscando en ubicaciones adicionales..." -ForegroundColor Yellow
    $found = Get-ChildItem -Path "$env:LOCALAPPDATA" -Filter "node.exe" -Recurse -ErrorAction SilentlyContinue -Depth 3 | Select-Object -First 1
    if ($found) {
        $nodePath = Split-Path $found.FullName -Parent
        Write-Host "✓ Encontrado: $nodePath" -ForegroundColor Green
    }
}

if (-not $nodePath) {
    Write-Host ""
    Write-Host "❌ Node.js no encontrado en el sistema." -ForegroundColor Red
    Write-Host ""
    Write-Host "Opciones para instalar:" -ForegroundColor Cyan
    Write-Host "1. Descargar desde: https://nodejs.org/" -ForegroundColor Yellow
    Write-Host "2. Usar winget: winget install OpenJS.NodeJS.LTS" -ForegroundColor Yellow
    Write-Host "3. Usar Microsoft Store: buscar 'Node.js'" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Presiona cualquier tecla para salir..."
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    exit 1
}

# Agregar al PATH del usuario (no requiere admin)
Write-Host ""
Write-Host "Agregando al PATH del usuario..." -ForegroundColor Yellow
try {
    $userPath = [Environment]::GetEnvironmentVariable("Path", "User")
    if ($userPath -notlike "*$nodePath*") {
        $newUserPath = if ($userPath) { "$userPath;$nodePath" } else { $nodePath }
        [Environment]::SetEnvironmentVariable("Path", $newUserPath, "User")
        Write-Host "✓ Agregado al PATH del usuario" -ForegroundColor Green
    } else {
        Write-Host "✓ Ya está en el PATH del usuario" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠ Error: $_" -ForegroundColor Yellow
}

# Actualizar PATH en esta sesión
$env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")
if ($env:Path -notlike "*$nodePath*") {
    $env:Path = "$env:Path;$nodePath"
}

Write-Host ""
Write-Host "Verificando..." -ForegroundColor Yellow

# Verificar
try {
    $nodeVersion = & node --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Node.js: $nodeVersion" -ForegroundColor Green
    } else {
        throw "Error"
    }
} catch {
    try {
        $nodeVersion = & "$nodePath\node.exe" --version
        Write-Host "✓ Node.js: $nodeVersion (desde ruta completa)" -ForegroundColor Green
    } catch {
        Write-Host "⚠ Node.js encontrado pero no accesible. Reinicia la terminal." -ForegroundColor Yellow
    }
}

try {
    $npmVersion = & npm --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ npm: $npmVersion" -ForegroundColor Green
    } else {
        throw "Error"
    }
} catch {
    Write-Host "⚠ npm no disponible. Reinicia la terminal." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "✅ Configuración completada" -ForegroundColor Green
Write-Host ""
Write-Host "NOTA: Si aún no funciona, cierra y vuelve a abrir esta terminal." -ForegroundColor Yellow
Write-Host "O ejecuta el script completo como Administrador: .\instalar-nodejs-y-path.ps1" -ForegroundColor Yellow
Write-Host ""
Write-Host "Presiona cualquier tecla para salir..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")












