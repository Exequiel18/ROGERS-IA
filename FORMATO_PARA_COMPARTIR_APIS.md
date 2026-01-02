# 📋 Formato para Compartir APIs de n8n

## Copia y completa este formato:

```markdown
## 🔗 Configuración n8n

### 1. URL Base de n8n
[Pega aquí la URL de tu n8n]
Ejemplo: http://localhost:5678 o https://tu-instancia.n8n.cloud

### 2. API Key (si está configurada)
[Pega aquí tu API Key de n8n, o escribe "NO CONFIGURADA"]

### 3. URL de mi App Next.js
[Pega aquí la URL de tu aplicación]
Ejemplo: http://localhost:3000 o https://tu-proyecto.vercel.app

### 4. Links de Endpoints que necesito verificar

#### Health Check
[TU_URL_N8N]/healthz

#### Listar Workflows
[TU_URL_N8N]/api/v1/workflows

#### Webhook de Supervisor (si ya existe)
[TU_URL_N8N]/webhook/cursor-supervisor

### 5. Variables de Entorno Disponibles en n8n
- NEXT_PUBLIC_SUPABASE_URL: [SÍ/NO]
- NEXT_PUBLIC_SUPABASE_ANON_KEY: [SÍ/NO]  
- OPENAI_API_KEY: [SÍ/NO]

### 6. ¿Tienes workflows activos?
[SÍ/NO] - Si SÍ, ¿cuántos? [NÚMERO]
```

---

## 🎯 Ejemplo Completo:

```markdown
## 🔗 Configuración n8n

### 1. URL Base de n8n
http://localhost:5678

### 2. API Key
NO CONFIGURADA

### 3. URL de mi App Next.js
http://localhost:3000

### 4. Links de Endpoints
- Health Check: http://localhost:5678/healthz
- Listar Workflows: http://localhost:5678/api/v1/workflows
- Webhook: http://localhost:5678/webhook/cursor-supervisor (aún no existe)

### 5. Variables de Entorno Disponibles
- NEXT_PUBLIC_SUPABASE_URL: SÍ
- NEXT_PUBLIC_SUPABASE_ANON_KEY: SÍ
- OPENAI_API_KEY: SÍ

### 6. ¿Tienes workflows activos?
SÍ - 3 workflows activos
```

---

## ✅ Una vez que compartas esto:

1. ✅ Verificaré que puedo acceder a n8n
2. ✅ Configuraré el workflow de supervisión
3. ✅ Conectaré todo automáticamente
4. ✅ NO ejecutaré nada, solo configuraré

**Pega tu información aquí abajo** 👇





