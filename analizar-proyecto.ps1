# Script para analizar la estructura del proyecto ROGERS IA
# Identifica problemas y organiza la información

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  ANALISIS DEL PROYECTO ROGERS IA" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$projectRoot = $PSScriptRoot
if (-not $projectRoot) {
    $projectRoot = Get-Location
}

Write-Host "Directorio del proyecto: $projectRoot" -ForegroundColor Yellow
Write-Host ""

# ============================================
# ANÁLISIS DE CARPETAS PRINCIPALES
# ============================================
Write-Host "[ANALISIS] Estructura de carpetas principales..." -ForegroundColor Yellow
Write-Host ""

$mainFolders = @(
    "src",
    "scripts",
    "deep-research-pack",
    "supabase",
    "docs",
    "examples"
)

foreach ($folder in $mainFolders) {
    $path = Join-Path $projectRoot $folder
    if (Test-Path $path) {
        $itemCount = (Get-ChildItem -Path $path -Recurse -File -ErrorAction SilentlyContinue).Count
        $folderCount = (Get-ChildItem -Path $path -Directory -ErrorAction SilentlyContinue).Count
        Write-Host "  [OK] $folder/" -ForegroundColor Green
        Write-Host "    Archivos: $itemCount | Carpetas: $folderCount" -ForegroundColor Gray
    } else {
        Write-Host "  [ERROR] $folder/ (no existe)" -ForegroundColor Red
    }
}

Write-Host ""

# ============================================
# ANÁLISIS DE ARCHIVOS DE CONFIGURACIÓN
# ============================================
Write-Host "[ANALISIS] Archivos de configuracion..." -ForegroundColor Yellow
Write-Host ""

$configFiles = @(
    "package.json",
    "tsconfig.json",
    "next.config.js",
    "tailwind.config.js",
    "postcss.config.js",
    ".env.local",
    ".env"
)

foreach ($file in $configFiles) {
    $path = Join-Path $projectRoot $file
    if (Test-Path $path) {
        $size = (Get-Item $path).Length
        $sizeKB = [math]::Round($size / 1KB, 2)
        Write-Host "  [OK] $file ($sizeKB` KB)" -ForegroundColor Green
    } else {
        Write-Host "  [ERROR] $file (no existe)" -ForegroundColor Red
    }
}

Write-Host ""

# ============================================
# ANÁLISIS DE SCRIPTS POWERSHELL
# ============================================
Write-Host "[ANALISIS] Scripts PowerShell..." -ForegroundColor Yellow
Write-Host ""

$scripts = Get-ChildItem -Path $projectRoot -Filter "*.ps1" -ErrorAction SilentlyContinue
if ($scripts) {
    Write-Host "  Encontrados $($scripts.Count) scripts:" -ForegroundColor Cyan
    foreach ($script in $scripts) {
        Write-Host "    - $($script.Name)" -ForegroundColor White
    }
} else {
    Write-Host "  ℹ No se encontraron scripts PowerShell" -ForegroundColor Gray
}

Write-Host ""

# ============================================
# ANÁLISIS DE DOCUMENTACIÓN
# ============================================
Write-Host "[ANALISIS] Documentacion (.md)..." -ForegroundColor Yellow
Write-Host ""

$docs = Get-ChildItem -Path $projectRoot -Filter "*.md" -ErrorAction SilentlyContinue
if ($docs) {
    Write-Host "  Encontrados $($docs.Count) archivos de documentacion:" -ForegroundColor Cyan
    $totalSize = ($docs | Measure-Object -Property Length -Sum).Sum
    $totalSizeMB = [math]::Round($totalSize / 1MB, 2)
    Write-Host "    Tamaño total: $totalSizeMB MB" -ForegroundColor Gray
    
    # Categorizar documentos
    $categories = @{
        "SOLUCION" = 0
        "INSTALAR" = 0
        "EJECUTAR" = 0
        "ACTIVACION" = 0
        "RESUMEN" = 0
        "OTROS" = 0
    }
    
    foreach ($doc in $docs) {
        $name = $doc.Name.ToUpper()
        if ($name -like "*SOLUCION*") { $categories["SOLUCION"]++ }
        elseif ($name -like "*INSTALAR*") { $categories["INSTALAR"]++ }
        elseif ($name -like "*EJECUTAR*") { $categories["EJECUTAR"]++ }
        elseif ($name -like "*ACTIVACION*" -or $name -like "*ACTIVAR*") { $categories["ACTIVACION"]++ }
        elseif ($name -like "*RESUMEN*") { $categories["RESUMEN"]++ }
        else { $categories["OTROS"]++ }
    }
    
    Write-Host ""
    Write-Host "  Categorias:" -ForegroundColor Cyan
    foreach ($cat in $categories.GetEnumerator() | Sort-Object Value -Descending) {
        if ($cat.Value -gt 0) {
            Write-Host "    $($cat.Key): $($cat.Value)" -ForegroundColor White
        }
    }
} else {
    Write-Host "  ℹ No se encontraron archivos de documentacion" -ForegroundColor Gray
}

Write-Host ""

# ============================================
# ANÁLISIS DE DEPENDENCIAS
# ============================================
Write-Host "[ANALISIS] Estado de dependencias..." -ForegroundColor Yellow
Write-Host ""

# Verificar Node.js
try {
    $nodeVersion = node --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  [OK] Node.js: $nodeVersion" -ForegroundColor Green
    } else {
        throw "Node.js no disponible"
    }
} catch {
    Write-Host "  [ERROR] Node.js: NO INSTALADO o no en PATH" -ForegroundColor Red
}

# Verificar npm
try {
    $npmVersion = npm --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  [OK] npm: $npmVersion" -ForegroundColor Green
    } else {
        throw "npm no disponible"
    }
} catch {
    Write-Host "  [ERROR] npm: NO DISPONIBLE" -ForegroundColor Red
}

# Verificar node_modules
$nodeModulesPath = Join-Path $projectRoot "node_modules"
if (Test-Path $nodeModulesPath) {
    $moduleCount = (Get-ChildItem -Path $nodeModulesPath -Directory -ErrorAction SilentlyContinue).Count
    $size = (Get-ChildItem -Path $nodeModulesPath -Recurse -ErrorAction SilentlyContinue | 
        Measure-Object -Property Length -Sum).Sum
    $sizeMB = [math]::Round($size / 1MB, 2)
    $msg = "  [OK] node_modules: $moduleCount paquetes ($sizeMB MB)"
    Write-Host $msg -ForegroundColor Green
} else {
    Write-Host "  [ERROR] node_modules: NO INSTALADO (ejecutar 'npm install')" -ForegroundColor Red
}

Write-Host ""

# ============================================
# ANÁLISIS DE CARPETA SRC
# ============================================
Write-Host "[ANALISIS] Estructura de src/..." -ForegroundColor Yellow
Write-Host ""

$srcPath = Join-Path $projectRoot "src"
if (Test-Path $srcPath) {
    $srcFolders = Get-ChildItem -Path $srcPath -Directory -ErrorAction SilentlyContinue
    if ($srcFolders) {
        Write-Host "  Carpetas principales:" -ForegroundColor Cyan
        foreach ($folder in $srcFolders) {
            $fileCount = (Get-ChildItem -Path $folder.FullName -Recurse -File -ErrorAction SilentlyContinue).Count
            $msg = "    - $($folder.Name)/ ($fileCount archivos)"
            Write-Host $msg -ForegroundColor White
        }
    }
} else {
    Write-Host "  [ERROR] src/ no existe" -ForegroundColor Red
}

Write-Host ""

# ============================================
# RESUMEN Y RECOMENDACIONES
# ============================================
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  RESUMEN Y RECOMENDACIONES" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$issues = @()

# Verificar Node.js
try {
    node --version | Out-Null
} catch {
    $issues += "Node.js no esta instalado o no esta en PATH"
}

# Verificar npm
try {
    npm --version | Out-Null
} catch {
    $issues += "npm no esta disponible"
}

# Verificar node_modules
if (-not (Test-Path $nodeModulesPath)) {
    $issues += "Dependencias no instaladas (ejecutar 'npm install')"
}

if ($issues.Count -gt 0) {
    Write-Host "PROBLEMAS DETECTADOS:" -ForegroundColor Red
    foreach ($issue in $issues) {
        Write-Host "  [ERROR] $issue" -ForegroundColor Red
    }
    Write-Host ""
    Write-Host "SOLUCIONES:" -ForegroundColor Yellow
    Write-Host "  1. Ejecutar: .\reinstalar-nodejs-completo.ps1" -ForegroundColor White
    Write-Host "  2. Despues de instalar Node.js: npm install" -ForegroundColor White
} else {
    Write-Host "[OK] Todo parece estar en orden!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Siguiente paso: npm install" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "Presiona cualquier tecla para salir..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

