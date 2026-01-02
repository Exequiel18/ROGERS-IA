# Script para activar agentes ROGERS IA
# Ejecutar en PowerShell donde Node.js esté disponible

Write-Host "🚀 Activando Agentes ROGERS IA" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Verificar Node.js
Write-Host "1️⃣ Verificando Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    $npmVersion = npm --version
    Write-Host "   ✅ Node.js: $nodeVersion" -ForegroundColor Green
    Write-Host "   ✅ npm: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Node.js no encontrado. Por favor:" -ForegroundColor Red
    Write-Host "      - Abre una nueva terminal" -ForegroundColor Yellow
    Write-Host "      - Verifica que Node.js esté instalado" -ForegroundColor Yellow
    Write-Host "      - Ejecuta: node --version" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "2️⃣ Verificando dependencias..." -ForegroundColor Yellow
if (-not (Test-Path "node_modules")) {
    Write-Host "   📦 Instalando dependencias..." -ForegroundColor Blue
    npm install
} else {
    Write-Host "   ✅ Dependencias ya instaladas" -ForegroundColor Green
}

Write-Host ""
Write-Host "3️⃣ Ejecutando Construcción Completa..." -ForegroundColor Yellow
Write-Host "   (Esto puede tomar varios minutos)" -ForegroundColor Gray
Write-Host ""
npm run construction

Write-Host ""
Write-Host "4️⃣ Ejecutando Demo de Agentes..." -ForegroundColor Yellow
Write-Host ""
npm run demo

Write-Host ""
Write-Host "✅ ¡Agentes activados exitosamente!" -ForegroundColor Green
Write-Host ""
Write-Host "📊 Próximos pasos:" -ForegroundColor Cyan
Write-Host "   - Abre: http://localhost:3000/dashboard/build" -ForegroundColor Yellow
Write-Host "   - Abre: http://localhost:3000/dashboard/demo" -ForegroundColor Yellow
Write-Host ""














