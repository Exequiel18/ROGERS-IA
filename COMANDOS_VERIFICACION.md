# 🔥 COMANDOS DE VERIFICACIÓN - FRONTIER FIRM

## Verificación Completa

```bash
# Verificación completa de Frontier Firm
npm run verify:frontier

# O directamente con tsx
tsx scripts/verificacion-frontier-firm.ts
```

## Verificaciones Individuales

### 1. Orquestación Total
```bash
npm run orquestacion:total
```

### 2. Healthcheck
```bash
curl http://localhost:3000/api/healthcheck
```

### 3. Webhook de Mercado Pago
```bash
curl -X POST http://localhost:3000/api/webhooks/mercadopago \
  -H "Content-Type: application/json" \
  -d '{
    "type": "payment",
    "data": {
      "id": "test_payment",
      "status": "approved"
    }
  }'
```

### 4. Dashboard de ROI
```bash
curl http://localhost:3000/api/dashboard/realtime
```

### 5. MCP Server de Mercado Pago
```bash
curl http://localhost:3000/api/mcp/mercadopago
```

### 6. Generación de Propuesta
```bash
curl -X POST http://localhost:3000/api/proposals/generate \
  -H "Content-Type: application/json" \
  -d '{
    "clientId": "client_id",
    "userId": "user_id",
    "amount": 800,
    "currency": "USD"
  }'
```

## Verificación de DoD (Definition of Done)

```bash
npm run verify:dod
```

## Verificación de Trinomio Digital

```bash
npm run trinomio:test
```

---

**Nota**: Si `npm` no está en PATH, usar `tsx` directamente o configurar PATH.












