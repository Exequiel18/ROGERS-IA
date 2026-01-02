# Deep Research Pack - ROGERS IA
## Contexto Unificado para el Cerebro de IA (RAG)

> **"Sin este contexto, la IA funciona como un MBA de Harvard con los ojos vendados"** - Liam Ottley

Este documento contiene el conocimiento de negocio real para Argentina que alimenta el RAG Engine. Es el **5% del trabajo** que permite que la IA haga el **95%** del trabajo de forma inteligente.

---

## 🎯 Filosofía del Operador Proactivo

### El Problema del SaaS Sprawl
Las PYMEs argentinas están ahogadas en herramientas desconectadas:
- WhatsApp para atención
- Excel para seguimiento
- Mercado Pago para cobros
- AFIP para facturación
- Calendarios para turnos

**ROGERS IA** reemplaza todo esto con un **operador unificado** que genera **Unidades de Valor** (señas cobradas, turnos confirmados).

### Unidades de Valor (Lo que Realmente Importa)
1. **Señas Cobradas**: Dinero real en la cuenta (ARS)
2. **Turnos Confirmados**: Compromisos reales con clientes
3. **Leads Calificados**: Oportunidades con score > 70

**Todo lo demás es ruido.**

---

## 🇦🇷 Contexto de Mercado Argentino

### Dolor Real de las PYMEs
1. **Fiscal**: El mayor dolor de cabeza. AFIP/ARCA es un laberinto.
2. **Cobranzas**: La inflación hace que cada día sin cobrar sea pérdida.
3. **Atención**: No pueden estar 24/7 en WhatsApp.
4. **Priorización**: No saben qué lead seguir primero.

### Scoring Determinista (La Fórmula del Éxito)
```
Score = (Dolor × 35%) + (Pago × 35%) + (Facilidad × 25%) - (Riesgo × 15%)
```

**Por qué funciona:**
- **Dolor 35%**: Si el cliente tiene urgencia, compra rápido.
- **Pago 35%**: Si tiene plata y está dispuesto, cierra.
- **Facilidad 25%**: Si es fácil de vender, no pierdes tiempo.
- **Riesgo -15%**: Si es riesgoso, lo descartas antes de perder tiempo.

**Umbrales:**
- **≥70**: Priorizar contacto inmediato
- **50-69**: Incluir en nurturing
- **30-49**: Mantener en base, no priorizar
- **<30**: Descartar (Kill Criteria)

---

## 💰 Monetización en ARS

### Mercado Pago Checkout API
- **Generación automática de links**: Cuando el agente detecta intención de compra
- **Pagos en ARS**: Sin conversión, sin complicaciones
- **Webhooks**: Actualización automática de estados
- **Señas**: Captura inmediata de compromiso del cliente

### Flujo de Valor
1. Cliente expresa interés → Agente detecta intención
2. Sistema genera link de pago automáticamente
3. Cliente paga seña → Unidad de Valor registrada
4. Sistema notifica al dueño → Handoff si es necesario

---

## 🛡️ Blindaje Fiscal Argentino

### RG 4290 - Validación CUIT y Condición IVA
- **Problema**: PYMEs no saben si su CUIT está correcto
- **Solución**: Validación automática + guía de corrección
- **Valor**: Tranquilidad legal

### RG 4291 - Facturación Electrónica
- **Problema**: Obligatorio pero complejo de configurar
- **Solución**: Wizard paso a paso + monitoreo continuo
- **Valor**: Cumplimiento automático

### RG 4292 - Domicilio Fiscal
- **Problema**: Debe estar actualizado o hay multas
- **Solución**: Monitoreo y alertas proactivas
- **Valor**: Evitar multas

### RG 4280 - Domicilio Fiscal Electrónico (DFE)
- **Problema**: Deben recibir comprobantes por email
- **Solución**: Configuración guiada + verificación
- **Valor**: No perder facturas importantes

**Esto no es solo tecnología. Es tranquilidad legal. Y eso se paga.**

---

## 🤖 El Cerebro de Contexto (RAG)

### Knowledge Base Structure
La base de conocimiento debe contener:

1. **Productos/Servicios**: Qué vende el negocio
2. **Procesos**: Cómo funciona el negocio
3. **Preguntas Frecuentes**: Respuestas comunes
4. **Políticas**: Reglas del negocio
5. **Compliance**: Información fiscal y legal

### Embeddings (1536 dimensiones)
- **Modelo**: OpenAI ada-002 o text-embedding-3
- **Búsqueda**: Cosine similarity en Supabase pgvector
- **Contexto**: Los últimos 5-10 items más relevantes

### Prompt Engineering
El sistema construye prompts con:
- Contexto del negocio (knowledge_base)
- Historial de conversación (últimos 10 mensajes)
- Intención detectada
- Acciones sugeridas

---

## 📊 Dashboard de los 4 Números Mágicos

### Por qué estos 4 números:
1. **Conversaciones**: Actividad = Oportunidad
2. **Leads Calificados**: Score > 70 = Calor
3. **Ventas (ARS)**: Dinero real = Éxito
4. **Tarea Semanal Crítica**: Foco = Resultados

**Mobile-first**: El dueño debe ver esto en su celular en < 10 segundos.

---

## 🔄 Orquestación n8n

### El "Capataz" que Mueve los Hilos
n8n ejecuta workflows que:
1. **Campañas de Nurturing**: Seguimiento automático de leads
2. **Kill Criteria**: Validación diaria de leads muertos
3. **Notificaciones**: Alertas al dueño cuando es necesario
4. **Integraciones**: Conecta WhatsApp, Mercado Pago, AFIP

### Kill Criteria (Cada 24 horas)
Un lead se descarta si:
- Sin interacción > 90 días Y score < 50
- Rechazo explícito
- Score < 20 (fuera del mercado)

---

## 📱 WhatsApp Business API (Meta Tech Provider)

### Por qué Meta Tech Provider Oficial:
- **Evita bloqueos**: Cumple con políticas de Meta
- **Escalabilidad**: Maneja miles de conversaciones
- **Confiabilidad**: Infraestructura empresarial

### Handoff Humano
El sistema detecta:
- **Frustración**: Palabras clave de enojo/problema
- **Oportunidad Alto Valor**: Intención de compra + presupuesto grande
- **Escalación Manual**: El agente puede solicitar handoff

**Cuando detecta handoff:**
1. Pausa la IA
2. Envía alerta al WhatsApp del dueño
3. Registra en `agent_logs` para auditoría ética
4. Espera intervención humana

---

## 🎯 TTFV < 10 Minutos (Time To First Value)

### Flujo de Bienvenida
1. **Registro** (2 min): Email + contraseña
2. **Onboarding** (3 min): 
   - Nombre empresa
   - CUIT
   - WhatsApp del dueño
3. **Primer Valor** (5 min):
   - Ve Dashboard con 4 Números Mágicos
   - Accede a Wizard Fiscal
   - Calcula primer score
   - Genera primer link de pago de prueba

**Total: 10 minutos máximo**

### Por qué es crítico:
Si el usuario no ve valor en 10 minutos, se va. El mercado argentino es impaciente.

---

## 🧠 Método BMAD (Best-practice Modular App Development)

### Reglas de Oro:
1. **Ningún archivo > 500 líneas**
2. **Fracturar si alcanza 400 líneas**
3. **Una responsabilidad por módulo**
4. **Todo en `/src`**

### Estructura Modular:
```
src/
├── lib/          # Lógica de negocio
├── components/   # UI modular
├── app/          # Routes y API
└── types/        # TypeScript estricto
```

---

## 🚀 Stack Técnico (95/5 Logic)

### El 95% (IA hace esto):
- Generación de código
- Implementación de features
- Resolución de bugs
- Optimizaciones

### El 5% (Tú haces esto):
- Alimentar este Deep Research Pack
- Definir Unidades de Valor
- Configurar integraciones críticas
- Validar cumplimiento fiscal

---

## 📈 Métricas de Éxito

### KPIs del Operador:
1. **Unidades de Valor Generadas**: Señas + Turnos
2. **TTFV**: < 10 minutos
3. **Score Promedio de Leads**: > 60
4. **Tasa de Handoff**: < 5% (IA maneja 95%)
5. **Cumplimiento Fiscal**: 100% (sin excepciones)

---

## 🎬 Marketing Autónomo (Holograma)

### El Avatar de IA
- **Generación de Contenido**: Guiones basados en este contexto
- **Lead Magnet**: "Comentá 'ROGERS' para recibir el link de pago"
- **Automatización**: YouTube + Reels + Lista de emails/WhatsApp

### Authority Hack:
No vendes software. Vendes **tranquilidad fiscal** y **dinero en la cuenta**.

---

## 🔐 Seguridad y Compliance

### Ley 25.326 (Protección de Datos Personales)
- **RLS habilitado**: Usuarios solo ven sus datos
- **Consentimiento explícito**: En registro
- **Derecho de supresión**: Implementado
- **Auditoría ética**: `agent_logs` registra todo

---

## 💡 Insights Clave para la IA

1. **No es un chatbot**: Es un operador que genera dinero
2. **No es un CRM**: Es un sistema de Unidades de Valor
3. **No es un sistema fiscal**: Es tranquilidad legal automatizada
4. **No es software genérico**: Está diseñado para Argentina

**La IA debe entender esto para construir correctamente.**

---

**Última actualización**: 2024
**Versión**: 1.0
**Mantenido por**: Equipo ROGERS IA














