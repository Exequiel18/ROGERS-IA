# Script PowerShell para instalar dependencias
# Ejecutar: .\instalar-dependencias.ps1

Write-Host "🚀 Instalando dependencias de ROGERS IA..." -ForegroundColor Cyan
Write-Host ""

# Intentar encontrar Node.js en ubicaciones comunes
$nodePaths = @(
    "$env:ProgramFiles\nodejs\npm.cmd",
    "$env:ProgramFiles (x86)\nodejs\npm.cmd",
    "$env:LOCALAPPDATA\Programs\nodejs\npm.cmd",
    "$env:APPDATA\npm\npm.cmd"
)

$npmPath = $null
foreach ($path in $nodePaths) {
    if (Test-Path $path) {
        $npmPath = $path
        Write-Host "✅ Node.js encontrado en: $path" -ForegroundColor Green
        break
    }
}

# Si no se encuentra, intentar con el comando npm directamente
if (-not $npmPath) {
    Write-Host "⚠️  Node.js no encontrado en ubicaciones comunes." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Intentando ejecutar npm directamente..." -ForegroundColor Cyan
    
    try {
        & npm install
        if ($LASTEXITCODE -eq 0) {
            Write-Host ""
            Write-Host "✅ Dependencias instaladas exitosamente!" -ForegroundColor Green
            exit 0
        }
    } catch {
        Write-Host "❌ Error: npm no está disponible en esta sesión." -ForegroundColor Red
    }
} else {
    # Ejecutar npm install usando la ruta encontrada
    Write-Host "Ejecutando npm install..." -ForegroundColor Cyan
    & $npmPath install
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "✅ Dependencias instaladas exitosamente!" -ForegroundColor Green
        Write-Host ""
        Write-Host "📋 Próximos pasos:" -ForegroundColor Cyan
        Write-Host "1. Configura OPENAI_API_KEY en .env.local"
        Write-Host "2. Ejecuta: npm run load:business-data <tu-user-id>"
        Write-Host "3. Prueba ToolLoopAgent: POST /api/agents/tool-loop"
        exit 0
    } else {
        Write-Host "❌ Error instalando dependencias" -ForegroundColor Red
        exit 1
    }
}

# Si llegamos aquí, npm no está disponible
Write-Host ""
Write-Host "❌ npm no está disponible en esta sesión." -ForegroundColor Red
Write-Host ""
Write-Host "📋 SOLUCIÓN RÁPIDA:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Abre una NUEVA terminal de PowerShell o CMD"
Write-Host "2. Navega al directorio:"
Write-Host "   cd 'C:\Users\Exequiel rogers\Desktop\ROGERS IA'"
Write-Host "3. Ejecuta: npm install"
Write-Host ""
Write-Host "O desde Visual Studio Code:"
Write-Host "1. Abre terminal integrada (Ctrl + `)"
Write-Host "2. Ejecuta: npm install"
Write-Host ""
Write-Host "Si npm sigue sin funcionar, verifica que Node.js esté instalado:"
Write-Host "   node -v"
Write-Host ""
Write-Host "Si no está instalado, descarga desde: https://nodejs.org/"

