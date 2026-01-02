# Script para Configurar npm en PATH
# Ejecutar como Administrador: PowerShell -ExecutionPolicy Bypass -File scripts/setup-npm-path.ps1

Write-Host "🔧 Configurando npm en PATH del sistema..." -ForegroundColor Cyan
Write-Host ""

# Buscar Node.js en ubicaciones comunes
$nodePaths = @(
    "C:\Program Files\nodejs",
    "C:\Program Files (x86)\nodejs",
    "$env:LOCALAPPDATA\Programs\nodejs",
    "$env:USERPROFILE\AppData\Roaming\npm",
    "$env:APPDATA\npm"
)

$foundNodePath = $null
$foundNpmPath = $null

Write-Host "Buscando Node.js y npm..." -ForegroundColor Yellow

foreach ($path in $nodePaths) {
    if (Test-Path $path) {
        Write-Host "  ✓ Encontrado: $path" -ForegroundColor Green
        
        # Buscar node.exe
        $nodeExe = Get-ChildItem $path -Filter "node.exe" -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($nodeExe) {
            $foundNodePath = $nodeExe.DirectoryName
            Write-Host "    ✓ node.exe encontrado en: $foundNodePath" -ForegroundColor Green
        }
        
        # Buscar npm.cmd
        $npmCmd = Get-ChildItem $path -Filter "npm.cmd" -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($npmCmd) {
            $foundNpmPath = $npmCmd.DirectoryName
            Write-Host "    ✓ npm.cmd encontrado en: $foundNpmPath" -ForegroundColor Green
        }
    }
}

# Si no se encontró, intentar instalar Node.js
if (-not $foundNodePath) {
    Write-Host ""
    Write-Host "⚠️  Node.js no encontrado en el sistema." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Opciones:" -ForegroundColor Cyan
    Write-Host "  1. Instalar Node.js desde https://nodejs.org/"
    Write-Host "  2. Usar nvm-windows: https://github.com/coreybutler/nvm-windows"
    Write-Host "  3. Usar winget: winget install OpenJS.NodeJS"
    Write-Host ""
    
    $install = Read-Host "¿Deseas instalar Node.js ahora usando winget? (S/N)"
    if ($install -eq "S" -or $install -eq "s") {
        Write-Host "Instalando Node.js..." -ForegroundColor Yellow
        try {
            winget install OpenJS.NodeJS --accept-package-agreements --accept-source-agreements
            Write-Host "✓ Node.js instalado. Reinicia PowerShell y ejecuta este script nuevamente." -ForegroundColor Green
            exit 0
        } catch {
            Write-Host "❌ Error instalando Node.js: $_" -ForegroundColor Red
            Write-Host "Instala Node.js manualmente desde https://nodejs.org/" -ForegroundColor Yellow
            exit 1
        }
    } else {
        Write-Host "Instala Node.js manualmente desde https://nodejs.org/" -ForegroundColor Yellow
        exit 1
    }
}

# Agregar al PATH del sistema
Write-Host ""
Write-Host "Agregando al PATH del sistema..." -ForegroundColor Yellow

try {
    # Obtener PATH actual del sistema
    $currentPath = [Environment]::GetEnvironmentVariable("Path", "Machine")
    
    # Verificar si ya está en el PATH
    $pathsToAdd = @()
    if ($foundNodePath -and $currentPath -notlike "*$foundNodePath*") {
        $pathsToAdd += $foundNodePath
    }
    if ($foundNpmPath -and $currentPath -notlike "*$foundNpmPath*") {
        $pathsToAdd += $foundNpmPath
    }
    
    if ($pathsToAdd.Count -gt 0) {
        # Agregar al PATH del sistema (requiere permisos de administrador)
        $newPath = $currentPath
        foreach ($path in $pathsToAdd) {
            $newPath += ";$path"
            Write-Host "  ✓ Agregando: $path" -ForegroundColor Green
        }
        
        [Environment]::SetEnvironmentVariable("Path", $newPath, "Machine")
        Write-Host ""
        Write-Host "✓ PATH actualizado en el sistema." -ForegroundColor Green
        Write-Host "  Reinicia PowerShell o ejecuta: refreshenv" -ForegroundColor Yellow
    } else {
        Write-Host "✓ Node.js y npm ya están en el PATH del sistema." -ForegroundColor Green
    }
    
    # También agregar al PATH de la sesión actual
    $env:Path += ";$foundNodePath"
    if ($foundNpmPath -and $foundNpmPath -ne $foundNodePath) {
        $env:Path += ";$foundNpmPath"
    }
    
    Write-Host ""
    Write-Host "Verificando instalación..." -ForegroundColor Yellow
    
    # Verificar node
    $nodeVersion = & node --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  ✓ Node.js: $nodeVersion" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  Node.js no disponible en esta sesión. Reinicia PowerShell." -ForegroundColor Yellow
    }
    
    # Verificar npm
    $npmVersion = & npm --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  ✓ npm: $npmVersion" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  npm no disponible en esta sesión. Reinicia PowerShell." -ForegroundColor Yellow
    }
    
    Write-Host ""
    Write-Host "✅ Configuración completada!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Próximos pasos:" -ForegroundColor Cyan
    Write-Host "  1. Reinicia PowerShell o ejecuta: refreshenv"
    Write-Host "  2. Verifica: node --version"
    Write-Host "  3. Verifica: npm --version"
    Write-Host "  4. Ejecuta: npm run verify:frontier"
    
} catch {
    Write-Host ""
    Write-Host "❌ Error configurando PATH: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "Solución alternativa:" -ForegroundColor Yellow
    Write-Host "  1. Abre PowerShell como Administrador"
    Write-Host "  2. Ejecuta este script: .\scripts\setup-npm-path.ps1"
    Write-Host "  3. O agrega manualmente al PATH del sistema:"
    Write-Host "     - Panel de Control > Sistema > Configuración avanzada"
    Write-Host "     - Variables de entorno > Path > Editar"
    Write-Host "     - Agregar: $foundNodePath"
    if ($foundNpmPath -and $foundNpmPath -ne $foundNodePath) {
        Write-Host "     - Agregar: $foundNpmPath"
    }
}












