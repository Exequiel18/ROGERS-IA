# Script para configurar token de Vercel
# Ejecutar: .\scripts\setup-vercel-token.ps1

$token = "vck_1QWrvXP3UnqAyYkx3oCXciYPJr6m4TzwOXvESfmKX1OX5GzNC5327uV0"
$teamId = "summs2yEgAcyyUtvDFfhTLx7"
$projectId = "prj_AUjtJJtl3Z1igsUWU6NLYGJ59zJU"
$externalToken = "9WPMt4hLSMPj6mYHGiduWt9q"

Write-Host "🔑 Configurando token de Vercel..." -ForegroundColor Cyan

# Crear archivo .env.local si no existe
if (-not (Test-Path ".env.local")) {
    New-Item -Path ".env.local" -ItemType File | Out-Null
    Write-Host "✅ Archivo .env.local creado" -ForegroundColor Green
}

# Leer contenido actual
$envContent = Get-Content ".env.local" -ErrorAction SilentlyContinue

# Verificar si ya existe
$hasToken = $envContent -match "VERCEL_API_TOKEN"
$hasTeamId = $envContent -match "VERCEL_TEAM_ID"
$hasProjectId = $envContent -match "VERCEL_PROJECT_ID"
$hasExternalToken = $envContent -match "EXTERNAL_API_TOKEN"

if ($hasToken) {
    Write-Host "⚠️  VERCEL_API_TOKEN ya existe, actualizando..." -ForegroundColor Yellow
    $envContent = $envContent | Where-Object { $_ -notmatch "VERCEL_API_TOKEN" }
} else {
    Write-Host "✅ Agregando VERCEL_API_TOKEN" -ForegroundColor Green
}

if ($hasTeamId) {
    Write-Host "⚠️  VERCEL_TEAM_ID ya existe, actualizando..." -ForegroundColor Yellow
    $envContent = $envContent | Where-Object { $_ -notmatch "VERCEL_TEAM_ID" }
} else {
    Write-Host "✅ Agregando VERCEL_TEAM_ID" -ForegroundColor Green
}

if ($hasProjectId) {
    Write-Host "⚠️  VERCEL_PROJECT_ID ya existe, actualizando..." -ForegroundColor Yellow
    $envContent = $envContent | Where-Object { $_ -notmatch "VERCEL_PROJECT_ID" }
} else {
    Write-Host "✅ Agregando VERCEL_PROJECT_ID" -ForegroundColor Green
}

if ($hasExternalToken) {
    Write-Host "⚠️  EXTERNAL_API_TOKEN ya existe, actualizando..." -ForegroundColor Yellow
    $envContent = $envContent | Where-Object { $_ -notmatch "EXTERNAL_API_TOKEN" }
} else {
    Write-Host "✅ Agregando EXTERNAL_API_TOKEN" -ForegroundColor Green
}

# Agregar nuevas variables
$envContent += "VERCEL_API_TOKEN=$token"
$envContent += "VERCEL_TEAM_ID=$teamId"
$envContent += "VERCEL_PROJECT_ID=$projectId"
$envContent += "EXTERNAL_API_TOKEN=$externalToken"

# Guardar
$envContent | Set-Content ".env.local"

Write-Host ""
Write-Host "✅ Configuración completada!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Variables configuradas:" -ForegroundColor Cyan
Write-Host "   VERCEL_API_TOKEN=$token" -ForegroundColor Gray
Write-Host "   VERCEL_TEAM_ID=$teamId" -ForegroundColor Gray
Write-Host "   VERCEL_PROJECT_ID=$projectId" -ForegroundColor Gray
Write-Host "   EXTERNAL_API_TOKEN=$externalToken" -ForegroundColor Gray
Write-Host ""
Write-Host "🧪 Probar conexión:" -ForegroundColor Cyan
Write-Host "   curl http://localhost:3000/api/vercel/test" -ForegroundColor Gray
Write-Host ""

