Write-Host "Reparando Node.js PATH (modo seguro)..." -ForegroundColor Cyan
Write-Host ""

function Add-ToUserPath([string]$dir) {
    if (-not (Test-Path $dir)) { return $false }

    $userPath = [Environment]::GetEnvironmentVariable("Path", "User")
    if ($userPath -and $userPath.Split(";") -contains $dir) {
        Write-Host "[OK] Ya estaba en PATH (User): $dir" -ForegroundColor Green
        return $true
    }

    $newUserPath = if ($userPath) { "$userPath;$dir" } else { $dir }
    [Environment]::SetEnvironmentVariable("Path", $newUserPath, "User")
    Write-Host "[OK] Agregado al PATH (User): $dir" -ForegroundColor Green
    return $true
}

function Refresh-SessionPath {
    $machinePath = [Environment]::GetEnvironmentVariable("Path", "Machine")
    $userPath    = [Environment]::GetEnvironmentVariable("Path", "User")
    $env:Path = "$machinePath;$userPath"
}

function Find-NodeDir {
    $candidates = @(
        "C:\Program Files\nodejs",
        "C:\Program Files (x86)\nodejs",
        "$env:LOCALAPPDATA\Programs\nodejs",
        "$env:USERPROFILE\AppData\Local\Programs\nodejs",
        "C:\nodejs",
        "C:\node"
    )

    foreach ($dir in $candidates) {
        if (Test-Path (Join-Path $dir "node.exe")) { return $dir }
    }

    # Si node existe en algun lado, where.exe te lo canta
    try {
        $where = (where.exe node 2>$null | Select-Object -First 1)
        if ($where) {
            return (Split-Path $where -Parent)
        }
    } catch {}

    return $null
}

function Install-NodeJS {
    Write-Host "Descargando Node.js LTS desde nodejs.org..." -ForegroundColor Cyan
    
    $tempDir = $env:TEMP
    $installerPath = Join-Path $tempDir "nodejs-installer.msi"
    
    # Obtener la URL de la ultima version LTS
    try {
        $response = Invoke-RestMethod -Uri "https://nodejs.org/dist/index.json" -UseBasicParsing
        $ltsVersion = ($response | Where-Object { $_.lts -ne $false } | Select-Object -First 1)
        
        if (-not $ltsVersion) {
            # Fallback a una version conocida
            $version = "20.11.0"
        } else {
            $version = $ltsVersion.version.TrimStart('v')
        }
        
        $arch = if ([Environment]::Is64BitOperatingSystem) { "x64" } else { "x86" }
        $downloadUrl = "https://nodejs.org/dist/v$version/node-v$version-$arch.msi"
        
        Write-Host "Descargando desde: $downloadUrl" -ForegroundColor Gray
        
        # Descargar el instalador
        try {
            Invoke-WebRequest -Uri $downloadUrl -OutFile $installerPath -UseBasicParsing
            Write-Host "[OK] Descarga completada" -ForegroundColor Green
        } catch {
            Write-Host "[ERROR] No se pudo descargar Node.js. Error: $_" -ForegroundColor Red
            return $false
        }
        
        # Instalar silenciosamente
        Write-Host "Instalando Node.js (esto puede tardar un momento)..." -ForegroundColor Cyan
        $installArgs = "/i `"$installerPath`" /quiet /norestart"
        $process = Start-Process -FilePath "msiexec.exe" -ArgumentList $installArgs -Wait -PassThru -NoNewWindow
        
        Start-Sleep -Seconds 3
        
        # Limpiar el instalador
        if (Test-Path $installerPath) {
            Remove-Item $installerPath -Force -ErrorAction SilentlyContinue
        }
        
        if ($process.ExitCode -eq 0 -or $process.ExitCode -eq 3010) {
            Write-Host "[OK] Node.js instalado correctamente" -ForegroundColor Green
            return $true
        } else {
            Write-Host "[ERROR] La instalacion fallo con codigo: $($process.ExitCode)" -ForegroundColor Red
            return $false
        }
    } catch {
        Write-Host "[ERROR] Error durante la instalacion: $_" -ForegroundColor Red
        return $false
    }
}

$nodeDir = Find-NodeDir

if (-not $nodeDir -or $nodeDir -eq "") {
    Write-Host "[INFO] Node.js no encontrado. Intentando instalar..." -ForegroundColor Yellow
    Write-Host ""
    
    # Intentar primero con winget (mas rapido si funciona)
    $hasWinget = $false
    try { 
        $wingetVersion = winget --version 2>&1 | Out-Null
        if ($LASTEXITCODE -eq 0) { $hasWinget = $true } 
    } catch {}

    if ($hasWinget) {
        Write-Host "Intentando con winget primero..." -ForegroundColor Cyan
        winget install OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements --silent 2>&1 | Out-Null
        Start-Sleep -Seconds 5
        $nodeDir = Find-NodeDir
    }
    
    # Si winget fallo o no esta disponible, descargar directamente
    if (-not $nodeDir -or $nodeDir -eq "") {
        Write-Host "winget no funciono, descargando directamente desde nodejs.org..." -ForegroundColor Cyan
        $installed = Install-NodeJS
        
        if ($installed) {
            Start-Sleep -Seconds 3
            $nodeDir = Find-NodeDir
        }
        
        if (-not $nodeDir -or $nodeDir -eq "") {
            Write-Host "[ERROR] No se pudo instalar Node.js automaticamente." -ForegroundColor Red
            Write-Host "[ADVERTENCIA] Por favor instala Node.js LTS manualmente desde: https://nodejs.org/" -ForegroundColor Yellow
            Write-Host "   Luego vuelve a correr este script." -ForegroundColor Yellow
            exit 1
        }
    }
}

Write-Host ""
Write-Host "Node detectado en: $nodeDir" -ForegroundColor Cyan

if ($nodeDir -and $nodeDir -ne "") {
    Add-ToUserPath $nodeDir | Out-Null
    Refresh-SessionPath
} else {
    Write-Host "[ERROR] No se puede agregar una ruta vacia al PATH." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Verificando..." -ForegroundColor Yellow

try {
    $nodeVersion = node -v 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] Node version: $nodeVersion" -ForegroundColor Green
    } else {
        Write-Host "[ERROR] node sigue sin funcionar. Cierra y reabre Cursor/PowerShell." -ForegroundColor Red
    }
} catch {
    Write-Host "[ERROR] node sigue sin funcionar. Cierra y reabre Cursor/PowerShell." -ForegroundColor Red
}

try {
    $npmVersion = npm -v 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] npm version: $npmVersion" -ForegroundColor Green
    } else {
        Write-Host "[ADVERTENCIA] npm no aparece aun. Prueba cerrar y reabrir Cursor." -ForegroundColor Yellow
    }
} catch {
    Write-Host "[ADVERTENCIA] npm no aparece aun. Prueba cerrar y reabrir Cursor." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "[LISTO] Si en Cursor sigue fallando: cierra Cursor COMPLETO y abrelo de nuevo." -ForegroundColor Green
