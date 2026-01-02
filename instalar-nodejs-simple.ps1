# Script simple para instalar Node.js
# Ejecutar como Administrador

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  INSTALACION DE NODE.JS" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar si winget esta disponible
$wingetAvailable = $false
try {
    $null = winget --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        $wingetAvailable = $true
        Write-Host "[OK] winget disponible" -ForegroundColor Green
    }
} catch {
    Write-Host "[INFO] winget no disponible" -ForegroundColor Yellow
}

# Instalar Node.js LTS
if ($wingetAvailable) {
    Write-Host ""
    Write-Host "Instalando Node.js LTS con winget..." -ForegroundColor Yellow
    try {
        winget install OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements --silent
        Write-Host "[OK] Instalacion completada" -ForegroundColor Green
        Start-Sleep -Seconds 5
        
        # Actualizar PATH
        $machinePath = [System.Environment]::GetEnvironmentVariable("Path", "Machine")
        $userPath = [System.Environment]::GetEnvironmentVariable("Path", "User")
        $env:Path = "$machinePath;$userPath"
        
        # Buscar Node.js
        $nodePaths = @(
            "C:\Program Files\nodejs",
            "C:\Program Files (x86)\nodejs"
        )
        
        $nodeFound = $false
        foreach ($path in $nodePaths) {
            $nodeExe = Join-Path $path "node.exe"
            if (Test-Path $nodeExe) {
                Write-Host ""
                Write-Host "[OK] Node.js encontrado en: $path" -ForegroundColor Green
                
                # Verificar version
                $nodeVersion = & "$nodeExe" --version
                Write-Host "[OK] Node.js version: $nodeVersion" -ForegroundColor Green
                
                # Verificar npm
                $npmPath = Join-Path $path "npm.cmd"
                if (Test-Path $npmPath) {
                    $npmVersion = & $npmPath --version
                    Write-Host "[OK] npm version: $npmVersion" -ForegroundColor Green
                }
                
                # Agregar al PATH del usuario si no esta
                $userPath = [Environment]::GetEnvironmentVariable("Path", "User")
                if ($userPath -notlike "*$path*") {
                    $newUserPath = if ($userPath) { "$userPath;$path" } else { $path }
                    [Environment]::SetEnvironmentVariable("Path", $newUserPath, "User")
                    Write-Host "[OK] Agregado al PATH del usuario" -ForegroundColor Green
                }
                
                $nodeFound = $true
                break
            }
        }
        
        if (-not $nodeFound) {
            Write-Host "[WARN] Node.js instalado pero no encontrado en ubicaciones esperadas" -ForegroundColor Yellow
        }
        
    } catch {
        Write-Host "[ERROR] Error al instalar: $_" -ForegroundColor Red
        $wingetAvailable = $false
    }
}

if (-not $wingetAvailable) {
    Write-Host ""
    Write-Host "INSTRUCCIONES MANUALES:" -ForegroundColor Cyan
    Write-Host "1. Abre tu navegador" -ForegroundColor White
    Write-Host "2. Ve a: https://nodejs.org/" -ForegroundColor White
    Write-Host "3. Descarga la version LTS" -ForegroundColor White
    Write-Host "4. Ejecuta el instalador .msi" -ForegroundColor White
    Write-Host "5. Asegurate de marcar 'Add to PATH'" -ForegroundColor White
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  IMPORTANTE" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Cierra y vuelve a abrir todas las terminales" -ForegroundColor Yellow
Write-Host "Reinicia VS Code/Cursor si esta abierto" -ForegroundColor Yellow
Write-Host ""
Write-Host "Luego verifica con: node --version" -ForegroundColor White
Write-Host ""
