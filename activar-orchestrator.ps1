# Script PowerShell para activar el orquestador
# Ejecuta: .\activar-orchestrator.ps1

Write-Host "ACTIVACION DEL ORQUESTADOR - ROGERS IA" -ForegroundColor Cyan
Write-Host ""

# Buscar Node.js
$nodePath = $null

# Intentar desde PATH primero
try {
    $nodePath = (Get-Command node -ErrorAction SilentlyContinue).Source
} catch {
    # Buscar en ubicaciones comunes
    $commonPaths = @(
        "$env:ProgramFiles\nodejs\node.exe",
        "${env:ProgramFiles(x86)}\nodejs\node.exe",
        "$env:LOCALAPPDATA\Programs\nodejs\node.exe"
    )
    
    foreach ($path in $commonPaths) {
        if (Test-Path $path) {
            $nodePath = $path
            break
        }
    }
}

if (-not $nodePath) {
    Write-Host "ERROR: Node.js no encontrado" -ForegroundColor Red
    Write-Host ""
    Write-Host "Soluciones:" -ForegroundColor Yellow
    Write-Host "  1. Instalar Node.js desde: https://nodejs.org/"
    Write-Host "  2. Agregar Node.js al PATH del sistema"
    Write-Host "  3. Reiniciar PowerShell"
    Write-Host ""
    exit 1
}

Write-Host "Node.js encontrado: $nodePath" -ForegroundColor Green
Write-Host ""

# Buscar npm
$npmPath = Join-Path (Split-Path $nodePath) "npm.cmd"
if (-not (Test-Path $npmPath)) {
    $npmPath = (Get-Command npm -ErrorAction SilentlyContinue).Source
}

if ($npmPath) {
    Write-Host "Ejecutando: npm run activate:orchestrator" -ForegroundColor Yellow
    Write-Host ""
    & $npmPath run activate:orchestrator
    exit $LASTEXITCODE
} else {
    Write-Host "ERROR: npm no encontrado" -ForegroundColor Red
    Write-Host ""
    Write-Host "Ejecutar manualmente:" -ForegroundColor Yellow
    Write-Host "  npm run activate:orchestrator"
    Write-Host "  O:"
    Write-Host "  tsx scripts/activate-orchestrator.ts"
    Write-Host ""
    exit 1
}
