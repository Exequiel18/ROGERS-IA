# Script para iniciar servidor de desarrollo
# Ejecutar en PowerShell donde Node.js esté disponible

Write-Host "🚀 Iniciando Servidor ROGERS IA" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Verificar Node.js
Write-Host "Verificando Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js no encontrado" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Iniciando servidor en http://localhost:3000" -ForegroundColor Blue
Write-Host "Presiona Ctrl+C para detener" -ForegroundColor Gray
Write-Host ""

npm run dev














