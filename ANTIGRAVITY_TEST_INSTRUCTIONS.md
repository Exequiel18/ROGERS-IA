# 🧪 Antigravity MCP Integration - Test Instructions

## ✅ Paso 1: Reiniciar Cursor (COMPLETADO si ya lo hiciste)

Para que Cursor cargue el servidor MCP de Antigravity:
1. Cerrar Cursor completamente
2. Volver a abrir Cursor
3. Abrir el workspace `ROGERS IA`

**Verificación**: El servidor MCP debería iniciarse automáticamente en segundo plano.

---

## 🧪 Paso 2: Probar Validación Automática

### Test 1: Archivo con Violaciones (RealCase.tsx)

1. Abrir el archivo: `src/test-cases/RealCase.tsx`
2. Hacer un cambio mínimo (agregar un espacio o comentario)
3. Guardar el archivo (Ctrl+S)
4. **Resultado esperado**: 
   - Antigravity debería validar el archivo
   - Mostrar notificación con violaciones detectadas
   - Ver en consola de Cursor los errores

### Test 2: Archivo Sin Violaciones

Crear un archivo de prueba correcto:

**Archivo**: `src/test-cases/GoodCase.tsx`

```tsx
import React from 'react';

/**
 * ✅ GOOD CASE - Sin violaciones
 * - Usa #121212 en lugar de #000000
 * - Botones de 56dp (h-14)
 * - ROI incluye comisión MP
 */

export function GoodCase() {
  return (
    <div className="bg-[#121212] p-6">
      <h1 className="text-white text-2xl mb-4">
        Caso Correcto
      </h1>
      
      {/* Botón de tamaño correcto (56dp) */}
      <button className="h-14 w-32 bg-blue-500 text-white rounded">
        Click Me
      </button>
    </div>
  );
}

/**
 * ✅ ROI con comisión de Mercado Pago
 */
export function calculateROICorrect(revenue: number, cost: number): number {
  const mpCommission = revenue * 0.035; // Comisión MP 3.5%
  const netRevenue = revenue - mpCommission;
  return netRevenue - cost;
}
```

**Resultado esperado**: ✅ Antigravity debería APROBAR este archivo

---

## 📊 Verificación de Resultados

### Caso 1: RealCase.tsx (CON violaciones)
```
❌ CÓDIGO RECHAZADO
- CRÍTICO: Uso de negro puro detectado (bg-black)
- ALTO: Botones <56dp detectados (h-10)
- ALTO: Falta comisión Mercado Pago en ROI
```

### Caso 2: GoodCase.tsx (SIN violaciones)
```
✅ CÓDIGO APROBADO
```

---

## 🔍 Troubleshooting

### Si el MCP server no responde:

1. **Verificar que el servidor está corriendo**:
   - Abrir Cursor Developer Tools (Help → Toggle Developer Tools)
   - Ir a Console
   - Buscar logs de "antigravity" o "MCP"

2. **Verificar configuración**:
   - Archivo existe: `c:\Users\Exequiel rogers\.cursor\mcp-server.json`
   - Configuración correcta de rutas y webhook URL

3. **Reintentar**:
   - Cerrar Cursor completamente
   - Eliminar caché si es necesario
   - Volver a abrir

### Si hay errores de red:

- Verificar que tienes internet
- Probar el webhook manualmente:
  ```bash
  curl -X POST https://exequiel999.app.n8n.cloud/webhook/supervisor-antigravedad \
    -H "Content-Type: application/json" \
    -d '{"body":{"code":"test","filePath":"test.tsx"}}'
  ```

---

## 🎯 Próximos Pasos Después del Test

Si todo funciona:
1. ✅ Configurar pre-commit hook (opcional)
2. ✅ Agregar más reglas a knowledge base
3. ✅ Configurar métricas dashboard
4. ✅ Documentar para el equipo

**¡El Director de Vuelo está listo para supervisar tu código en tiempo real!** ✈️
