# Instrucciones de Activación WhatsApp

¡Excelente! La parte de requisitos de la App (Icono y Privacidad) está lista.
Ahora vamos a conectar los "cables" entre WhatsApp y tu cerebro (n8n).

## Paso 1: Configurar n8n (Tu Cerebro)

1. Abrí tu panel de **n8n**.
2. Importá el archivo de workflow:
    `d:\ROGERS IA\docs\n8n-workflows\whatsapp-message-processor-CLOUD-FINAL.json`
3. **IMPORTANTE**:
    * Hacé doble click en el nodo **"Generar Respuesta (OpenAI)"**.
    * Asegurate de que en "Credential" esté seleccionada tu API Key de OpenAI.
4. **Activa** el workflow (switch arriba a la derecha -> **Active/Green**).
5. Hacé doble click en el primer nodo **"Webhook - Link (POST)"**.
6. Copiá la **Production URL**.

## Paso 2: Configurar Meta (Facebook Developers)

1. Volvé al panel de Meta -> WhatsApp -> Configuration.
2. Bajá hasta la sección **Webhook** y click en **"Edit"**.
3. **Callback URL**: Pegá la URL de Producción de n8n que copiaste.
4. **Verify Token**: Escribí exactamente: `rogers-ia-token`
5. Click en **Verify and Save**.

> Si da error, verificá que el switch de n8n esté en VERDE (Active).

## Paso 3: Suscripción a Mensajes

1. Una vez verificado el Webhook, en la misma sección de Meta, click en **"manage"** (o "Administrar") en los campos del Webhook.
2. Buscá **`messages`** en la lista y click en **Subscribe**.
3. (Opcional) También podés suscribirte a `message_status` si querés tracking de lectura.

## Paso 4: ¡PRUEBA FINAL

1. Mandá un mensaje (ej: "Hola Rogers") al número de teléfono de prueba (o el tuyo conectado).
2. Deberías recibir respuesta automática.

¡Avisame cuando hayas completado estos pasos!
