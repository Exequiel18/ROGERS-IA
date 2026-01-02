# 🔄 REINICIAR SERVIDOR - INSTRUCCIONES

## ⚠️ IMPORTANTE

Next.js carga las variables de entorno **al iniciar el servidor**. Como configuramos las credenciales **después** de iniciar, necesitás reiniciar el servidor para que las cargue.

---

## 📋 PASOS PARA REINICIAR

### 1. Detener el Servidor Actual

**Opción A: Si está corriendo en una terminal visible**
- Ir a la terminal donde corre `npm run dev`
- Presionar `Ctrl + C` para detenerlo

**Opción B: Si está corriendo en background**
```powershell
# Buscar el proceso de Node.js
Get-Process node | Where-Object {$_.Path -like "*node*"}

# Detener el proceso (si es necesario)
Stop-Process -Name node -Force
```

### 2. Reiniciar el Servidor

```powershell
cd "C:\Users\Exequiel rogers\Desktop\ROGERS IA"
npm run dev
```

### 3. Verificar que Inicie Correctamente

Deberías ver en la consola:
```
✓ Ready in X seconds
○ Local: http://localhost:3000
```

### 4. Acceder al Sistema

Abrir en el navegador:
- **Principal**: http://localhost:3000
- **Dashboard**: http://localhost:3000/dashboard
- **Status**: http://localhost:3000/dashboard/status

---

## ✅ VERIFICACIÓN

Una vez reiniciado, el servidor debería:
- ✅ Cargar todas las variables de entorno
- ✅ Conectarse a Supabase correctamente
- ✅ Inicializar OpenAI
- ✅ Responder sin errores 500

---

## 🔍 Si Sigue Habiendo Errores

1. **Verificar que .env.local esté guardado**
   ```powershell
   Get-Content .env.local | Select-String "OPENAI_API_KEY"
   ```

2. **Verificar que no haya espacios extra en las variables**
   - Las variables NO deben tener espacios antes o después del `=`

3. **Verificar la consola del servidor**
   - Los errores específicos aparecerán en la terminal donde corre `npm run dev`

4. **Verificar que las credenciales sean válidas**
   - OpenAI API Key debe empezar con `sk-`
   - Supabase URL debe ser `https://xxxxx.supabase.co`
   - Mercado Pago tokens deben empezar con `APP_USR-`

---

**Una vez reiniciado, el sistema debería funcionar correctamente con todas las credenciales configuradas.**








