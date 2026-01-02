# 🚀 Cómo Ejecutar el Despliegue

## Opción 1: Desde el Dashboard (Recomendado)

1. Iniciar servidor:
```bash
npm run dev
```

2. Abrir navegador:
```
http://localhost:3000/dashboard/deploy
```

3. Click en "🚀 Iniciar Despliegue Completo"

4. Ver resultados en tiempo real

---

## Opción 2: Vía API (Desde el Navegador)

1. Abrir DevTools (F12)

2. Ejecutar en la consola:
```javascript
fetch('/api/deploy/complete', { method: 'POST' })
  .then(r => r.json())
  .then(data => {
    console.log('✅ Despliegue completado:', data);
    console.log('📊 Resumen:', data.summary);
    console.log('🎯 Validaciones críticas:', data.deploymentResult?.results?.filter(r => r.taskId.includes('validate')));
  });
```

---

## Opción 3: Script CLI (Si npm está configurado)

```bash
npm run deploy
```

---

## 📊 Qué Verás

### Fases Ejecutadas

1. ✅ Fase 1: Validación y Verificación Interna
2. ✅ Fase 2: Verificación de Componentes y UI
3. ✅ Fase 3: Verificación de Servicios Internos
4. ✅ Fase 4: Verificación de API Routes
5. ✅ Fase 5: Verificación de Agentes
6. ✅ **Fase 6: Validaciones Críticas** (NUEVA)
   - Scoring con pesos correctos
   - Kill Criteria
   - Unidades de Valor
   - TTFV < 10 minutos
   - RAG Context
   - Operador Proactivo
7. ✅ Fase 7: Generación de Reportes
8. ⏳ Fase 8: Integraciones con APIs (requiere configuración)

---

## 🎯 Validaciones Críticas a Verificar

Al ejecutar el despliegue, verás:

- ✅ **Scoring**: Usa pesos correctos (35%, 35%, 25%, -15%)
- ✅ **Kill Criteria**: 72 horas sin tracción = descartar
- ✅ **Unidades de Valor**: Sistema puede generar dinero real
- ✅ **TTFV**: < 10 minutos garantizado
- ✅ **RAG Context**: Resuelve Problema del Contexto
- ✅ **Operador Proactivo**: Genera Unidades de Valor, no solo responde

---

## 📈 Resultado Esperado

```json
{
  "success": true,
  "summary": {
    "totalPhases": 8,
    "completed": 22,
    "errors": 0,
    "bmadCompliant": 26,
    "apisPending": 1,
    "successRate": "100%"
  }
}
```

---

**Ejecuta el despliegue y verifica que todas las validaciones críticas pasen.**














