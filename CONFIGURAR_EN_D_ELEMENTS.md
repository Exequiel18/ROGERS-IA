# 💾 CONFIGURAR COMUNICACIÓN ANTIGRAVITY EN D:\ (Elements)

## 🎯 OBJETIVO

Configurar el sistema de comunicación bidireccional con Antigravity en la unidad **D:\ (Elements)** donde hay más espacio disponible.

---

## 📋 PASOS PARA CONFIGURAR EN D:\

### **Opción 1: Si el proyecto ya está en D:\**

Si ya tienes el proyecto en `D:\ROGERS IA`, solo necesitas:

1. **Navegar al proyecto:**
   ```powershell
   cd "D:\ROGERS IA"
   ```

2. **Verificar que el servidor esté corriendo:**
   ```powershell
   npm run dev
   ```

3. **Probar la comunicación:**
   ```powershell
   npm run antigravity:collaborate agents
   npm run antigravity:collaborate idea "Test desde D:\"
   ```

---

### **Opción 2: Mover el proyecto a D:\ (Recomendado)**

Si el proyecto está en `C:\Users\Exequiel rogers\Desktop\ROGERS IA`, muévelo a D:\:

#### **Paso 1: Crear directorio en D:\**
```powershell
# Crear carpeta en D:\
New-Item -ItemType Directory -Path "D:\ROGERS IA" -Force

# O si prefieres otro nombre:
New-Item -ItemType Directory -Path "D:\Projects\ROGERS IA" -Force
```

#### **Paso 2: Copiar proyecto (sin node_modules)**
```powershell
# Desde C:\Users\Exequiel rogers\Desktop\ROGERS IA
$source = "C:\Users\Exequiel rogers\Desktop\ROGERS IA"
$dest = "D:\ROGERS IA"

# Copiar todo excepto node_modules
Get-ChildItem -Path $source -Recurse -Exclude node_modules,.next,dist | 
    Copy-Item -Destination { $_.FullName.Replace($source, $dest) } -Force
```

#### **Paso 3: Reinstalar dependencias**
```powershell
cd "D:\ROGERS IA"
npm install
```

#### **Paso 4: Copiar .env.local**
```powershell
# Copiar archivo de configuración
Copy-Item "C:\Users\Exequiel rogers\Desktop\ROGERS IA\.env.local" -Destination "D:\ROGERS IA\.env.local" -Force
```

---

### **Opción 3: Crear proyecto nuevo en D:\ (Solo comunicación)**

Si solo quieres probar la comunicación sin mover todo el proyecto:

#### **Paso 1: Crear estructura mínima**
```powershell
# Crear directorio
New-Item -ItemType Directory -Path "D:\ROGERS IA Communication" -Force
cd "D:\ROGERS IA Communication"

# Crear estructura básica
New-Item -ItemType Directory -Path "src\app\api\antigravity\communicate" -Force
New-Item -ItemType Directory -Path "src\lib\antigravity" -Force
New-Item -ItemType Directory -Path "scripts" -Force
```

#### **Paso 2: Copiar archivos necesarios**
```powershell
$source = "C:\Users\Exequiel rogers\Desktop\ROGERS IA"

# Copiar archivos de comunicación
Copy-Item "$source\src\app\api\antigravity\communicate\route.ts" -Destination "src\app\api\antigravity\communicate\route.ts" -Force
Copy-Item "$source\src\lib\antigravity\communication-client.ts" -Destination "src\lib\antigravity\communication-client.ts" -Force
Copy-Item "$source\scripts\cursor-antigravity-collaborate.ts" -Destination "scripts\cursor-antigravity-collaborate.ts" -Force
```

---

## 🚀 CONFIGURACIÓN RÁPIDA EN D:\

### **Script PowerShell para configurar todo:**

```powershell
# Script: configurar-en-d.ps1

# 1. Crear directorio
$projectPath = "D:\ROGERS IA"
New-Item -ItemType Directory -Path $projectPath -Force | Out-Null

# 2. Navegar
Set-Location $projectPath

# 3. Verificar si ya existe proyecto
if (Test-Path "package.json") {
    Write-Host "✅ Proyecto ya existe en D:\ROGERS IA"
    Write-Host "📦 Reinstalando dependencias..."
    npm install
} else {
    Write-Host "❌ Proyecto no encontrado. Copia los archivos primero."
    Write-Host "   O ejecuta: npm init -y"
}

# 4. Verificar .env.local
if (Test-Path ".env.local") {
    Write-Host "✅ .env.local encontrado"
} else {
    Write-Host "⚠️  .env.local no encontrado. Cópialo desde C:\"
}

# 5. Probar comunicación
Write-Host "`n🧪 Probando comunicación..."
npm run antigravity:collaborate agents
```

---

## 🧪 PROBAR COMUNICACIÓN EN D:\

### **1. Iniciar servidor:**
```powershell
cd "D:\ROGERS IA"
npm run dev
```

### **2. En otra terminal, probar:**
```powershell
cd "D:\ROGERS IA"

# Listar agentes
npm run antigravity:collaborate agents

# Compartir idea
npm run antigravity:collaborate idea "Test desde D:\ Elements"

# Ver mensajes
npm run antigravity:collaborate messages
```

---

## 📁 ESTRUCTURA EN D:\

```
D:\ROGERS IA\
├── src\
│   ├── app\
│   │   └── api\
│   │       └── antigravity\
│   │           └── communicate\
│   │               └── route.ts
│   └── lib\
│       └── antigravity\
│           └── communication-client.ts
├── scripts\
│   └── cursor-antigravity-collaborate.ts
├── package.json
├── .env.local
└── ...
```

---

## ✅ CHECKLIST

- [ ] Directorio creado en D:\
- [ ] Proyecto copiado o movido
- [ ] Dependencias instaladas (`npm install`)
- [ ] `.env.local` copiado
- [ ] Servidor iniciado (`npm run dev`)
- [ ] Comunicación probada (`npm run antigravity:collaborate agents`)

---

## 🎯 COMANDOS RÁPIDOS

```powershell
# Navegar a D:\
cd "D:\ROGERS IA"

# Iniciar servidor
npm run dev

# Probar comunicación
npm run antigravity:collaborate agents
npm run antigravity:collaborate idea "Test"
npm run antigravity:collaborate messages
```

---

**Configuración lista para D:\ (Elements)** 💾





