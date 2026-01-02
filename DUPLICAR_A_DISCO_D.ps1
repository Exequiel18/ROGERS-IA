# Script para duplicar ROGERS IA a disco D:
# Este script copia el proyecto completo excluyendo node_modules, .next, dist, .git

Write-Host "🚀 Duplicando ROGERS IA a disco D:" -ForegroundColor Cyan
Write-Host ""

# Rutas
$origen = "C:\Users\Exequiel rogers\Desktop\ROGERS IA"
$destino = "D:\ROGERS IA"

# Verificar que el origen existe
if (-not (Test-Path $origen)) {
    Write-Host "❌ Error: No se encuentra el proyecto en: $origen" -ForegroundColor Red
    exit 1
}

# Verificar espacio en D:
Write-Host "📊 Verificando espacio en D:\..." -ForegroundColor Yellow
$drive = Get-PSDrive D -ErrorAction SilentlyContinue
if ($drive) {
    $espacioLibreGB = [math]::Round($drive.Free / 1GB, 2)
    Write-Host "✅ Espacio libre en D:: $espacioLibreGB GB" -ForegroundColor Green
    
    if ($espacioLibreGB -lt 5) {
        Write-Host "⚠️  Advertencia: Menos de 5 GB libres en D:" -ForegroundColor Yellow
    }
} else {
    Write-Host "❌ Error: No se puede acceder a D:\" -ForegroundColor Red
    exit 1
}

# Crear directorio destino
Write-Host ""
Write-Host "📁 Creando directorio en D:\..." -ForegroundColor Yellow
if (Test-Path $destino) {
    Write-Host "⚠️  El directorio $destino ya existe" -ForegroundColor Yellow
    $respuesta = Read-Host "¿Deseas sobrescribirlo? (S/N)"
    if ($respuesta -ne "S" -and $respuesta -ne "s") {
        Write-Host "❌ Operación cancelada" -ForegroundColor Red
        exit 0
    }
    Remove-Item -Path $destino -Recurse -Force
}
New-Item -ItemType Directory -Path $destino -Force | Out-Null
Write-Host "✅ Directorio creado: $destino" -ForegroundColor Green

# Excluir estas carpetas/archivos
$excluir = @(
    "node_modules",
    ".next",
    "dist",
    ".git",
    ".vercel",
    "*.log",
    ".cache"
)

Write-Host ""
Write-Host "📦 Copiando archivos (excluyendo node_modules, .next, dist, .git)..." -ForegroundColor Yellow
Write-Host "   Esto puede tardar varios minutos..." -ForegroundColor Gray

# Función para copiar excluyendo
function Copy-Excluding {
    param(
        [string]$Source,
        [string]$Destination,
        [string[]]$Exclude
    )
    
    Get-ChildItem -Path $Source -Recurse | Where-Object {
        $item = $_
        $relativePath = $item.FullName.Substring($Source.Length + 1)
        $shouldExclude = $false
        
        foreach ($pattern in $Exclude) {
            if ($relativePath -like "*\$pattern\*" -or $relativePath -like "$pattern\*" -or $relativePath -like "*\$pattern") {
                $shouldExclude = $true
                break
            }
        }
        
        -not $shouldExclude
    } | ForEach-Object {
        $destPath = $_.FullName.Replace($Source, $Destination)
        $destDir = Split-Path $destPath -Parent
        
        if (-not (Test-Path $destDir)) {
            New-Item -ItemType Directory -Path $destDir -Force | Out-Null
        }
        
        if (-not $_.PSIsContainer) {
            Copy-Item -Path $_.FullName -Destination $destPath -Force
        }
    }
}

# Copiar archivos
try {
    Copy-Excluding -Source $origen -Destination $destino -Exclude $excluir
    Write-Host "✅ Archivos copiados correctamente" -ForegroundColor Green
} catch {
    Write-Host "❌ Error al copiar archivos: $_" -ForegroundColor Red
    exit 1
}

# Copiar .env.local si existe
Write-Host ""
Write-Host "🔐 Copiando variables de entorno..." -ForegroundColor Yellow
$envFile = Join-Path $origen ".env.local"
if (Test-Path $envFile) {
    Copy-Item -Path $envFile -Destination (Join-Path $destino ".env.local") -Force
    Write-Host "✅ .env.local copiado" -ForegroundColor Green
} else {
    Write-Host "⚠️  .env.local no encontrado en origen" -ForegroundColor Yellow
}

# Instalar dependencias en destino
Write-Host ""
Write-Host "📥 Instalando dependencias en D:\ROGERS IA..." -ForegroundColor Yellow
Write-Host "   Esto puede tardar varios minutos..." -ForegroundColor Gray

Push-Location $destino
try {
    npm install
    Write-Host "✅ Dependencias instaladas correctamente" -ForegroundColor Green
} catch {
    Write-Host "❌ Error al instalar dependencias: $_" -ForegroundColor Red
    Write-Host "   Puedes ejecutar 'npm install' manualmente en: $destino" -ForegroundColor Yellow
} finally {
    Pop-Location
}

# Resumen final
Write-Host ""
Write-Host "════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "✅ DUPLICACIÓN COMPLETA" -ForegroundColor Green
Write-Host "════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "📍 Proyecto original: $origen" -ForegroundColor White
Write-Host "📍 Proyecto duplicado: $destino" -ForegroundColor White
Write-Host ""
Write-Host "📝 Próximos pasos:" -ForegroundColor Yellow
Write-Host "   1. Cambia a D:\ROGERS IA" -ForegroundColor White
Write-Host "   2. Ejecuta: npm run dev" -ForegroundColor White
Write-Host "   3. Si hay errores, ejecuta: npm install" -ForegroundColor White
Write-Host ""
Write-Host "💡 El archivo .cursor/mcp-server.json está configurado" -ForegroundColor Cyan
Write-Host "   para ambos proyectos (origen y duplicado)" -ForegroundColor Gray
Write-Host ""




