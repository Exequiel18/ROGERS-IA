# Script para configurar DATABASE_URL
# Ejecutar: .\scripts\setup-database-url.ps1

$dbUrl = "postgresql://postgres:[YOUR-PASSWORD]@db.phcfmhxlixdogveondji.supabase.co:5432/postgres"
$supabaseDbUrl = $dbUrl

Write-Host "Configurando DATABASE_URL..." -ForegroundColor Cyan

# Crear archivo .env.local si no existe
if (-not (Test-Path ".env.local")) {
    New-Item -Path ".env.local" -ItemType File | Out-Null
    Write-Host "Archivo .env.local creado" -ForegroundColor Green
}

# Leer contenido actual
$envContent = Get-Content ".env.local" -ErrorAction SilentlyContinue

# Verificar si ya existe
$hasDbUrl = $envContent -match "DATABASE_URL"

if ($hasDbUrl) {
    Write-Host "DATABASE_URL ya existe, actualizando..." -ForegroundColor Yellow
    $envContent = $envContent | Where-Object { $_ -notmatch "DATABASE_URL" }
}
else {
    Write-Host "Agregando DATABASE_URL" -ForegroundColor Green
}

# Agregar nuevas variables
$envContent += "DATABASE_URL=$dbUrl"
$envContent += "SUPABASE_DB_URL=$supabaseDbUrl"

# Guardar
$envContent | Set-Content ".env.local"

Write-Host "Configuracion completada!" -ForegroundColor Green
Write-Host "IMPORTANTE: Reemplazar [YOUR-PASSWORD] con tu password real" -ForegroundColor Yellow
Write-Host "Para obtener el password:" -ForegroundColor Cyan
Write-Host "   1. Ir a: https://app.supabase.com" -ForegroundColor Gray
Write-Host "   2. Tu Proyecto - Settings - Database" -ForegroundColor Gray
Write-Host "   3. Buscar Connection string o resetear password" -ForegroundColor Gray
Write-Host "Ejecutar migraciones:" -ForegroundColor Cyan
Write-Host "   npm run migrations:direct" -ForegroundColor Gray

Write-Host ""

