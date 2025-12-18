# 🧪 Testing & Troubleshooting Guide

## Pre-requisitos de testing

1. ✅ Backend FastAPI corriendo en `http://0.0.0.0:8000`
2. ✅ Frontend Next.js corriendo en `http://localhost:3000`
3. ✅ Navegador moderno (Chrome, Firefox, Safari, Edge)
4. ✅ DevTools abierto (F12)

## Pruebas manuales rápidas

### Test 1: Verificar conexión al backend

```bash
# En terminal
curl -X POST http://0.0.0.0:8000/chat/stream \
  -H "Content-Type: application/json" \
  -d '{"message": "Hola", "history": []}'
```

**Resultado esperado**: Stream de texto (chunks)

### Test 2: Verificar CORS

1. Abre DevTools (F12)
2. Ve a "Console"
3. Escribe:

```javascript
fetch('http://0.0.0.0:8000/chat/stream', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ message: 'test', history: [] })
})
.then(r => r.text())
.then(console.log)
.catch(console.error)
```

**Resultado esperado**: Texto del stream sin errores CORS

### Test 3: Prueba completa en UI

1. Abre http://localhost:3000
2. Escribe: "¿Cuál es 2+2?"
3. Presiona Enviar
4. Observa:
   - ✅ Burbuja azul con tu pregunta
   - ✅ Burbuja gris con respuesta (con dots loader)
   - ✅ Respuesta aparece token por token
   - ✅ Auto-scroll al final

## Troubleshooting detallado

### Problema: "CORS error" en console

```
Access to XMLHttpRequest at 'http://0.0.0.0:8000/chat/stream' from 
origin 'http://localhost:3000' has been blocked by CORS policy
```

**Solución:**

1. Verifica que backend tiene CORS en `fastapi_app_stream.py`:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

2. Reinicia el backend:

```bash
# Ctrl+C en backend terminal
python fastapi_app_stream.py
```

### Problema: "Cannot GET /" en http://localhost:3000

**Solución:**

```bash
# Asegúrate de estar en el directorio correcto
cd /home/gigpz/chat-frontend

# Verifica que npm run dev está ejecutándose
npm run dev

# Espera a que veas: "- ready started server on ..."
# Luego actualiza página en navegador
```

### Problema: Puerto 3000 en uso

```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solución:**

```bash
# Encuentra proceso en puerto 3000
lsof -i :3000

# Mata el proceso (reemplaza PID)
kill -9 <PID>

# O cambia puerto
npm run dev -- -p 3001
```

### Problema: "Backend not responding" o conexión rechazada

**Debugging:**

```bash
# Verifica que backend está corriendo
curl http://0.0.0.0:8000/docs

# Debería abrir Swagger UI

# Si no funciona, inicia backend
cd /home/gigpz/proyectos-python
python fastapi_app_stream.py

# O con uvicorn directamente
uvicorn fastapi_app_stream:app --host 0.0.0.0 --port 8000 --reload
```

### Problema: Respuestas lentas o bloqueadas

**Checklist:**

- [ ] OpenAI API key está en `.env`?
  ```bash
  cd /home/gigpz/proyectos-python
  cat .env | grep OPENAI
  ```

- [ ] API key es válida?
  ```bash
  curl https://api.openai.com/v1/models \
    -H "Authorization: Bearer $OPENAI_API_KEY"
  ```

- [ ] Backend está en modo debug (lento)?
  ```bash
  # Uvicorn sin --reload es más rápido
  uvicorn fastapi_app_stream:app --host 0.0.0.0 --port 8000
  ```

### Problema: Chat muestra error después de enviar

**Pasos para debuggear:**

1. Abre DevTools → Console
2. Busca mensajes de error rojo
3. Haz scroll en console
4. Verifica tab "Network":
   - Busca solicitud POST a `/chat/stream`
   - Verifica status code (200 = OK)
   - Abre "Response" para ver el stream

**Errores comunes:**

```
400 Bad Request
→ El JSON enviado es incorrecto
→ Verifica structure en ChatInterface.tsx línea ~87

500 Internal Server Error
→ Error en backend
→ Verifica logs en terminal del backend

401 Unauthorized
→ OpenAI API key inválida/expirada
→ Renueva en https://platform.openai.com/api-keys

429 Too Many Requests
→ Rate limit de OpenAI
→ Espera antes de enviar más mensajes
```

## Testing con DevTools

### Console Logging

Para debugging, puedes agregar logs en `ChatInterface.tsx`:

```typescript
const handleSendMessage = async (userMessage: string) => {
  console.log("📤 Enviando:", userMessage)
  console.log("📋 Historial:", formatHistory())
  
  try {
    // ... rest del código
    console.log("✅ Streaming iniciado")
  } catch (err) {
    console.error("❌ Error:", err)
  }
}
```

### Network Tab

1. DevTools → Network tab
2. Envía un mensaje
3. Busca la solicitud POST a `/chat/stream`
4. Verifica:
   - **Status**: 200 OK
   - **Headers**: Content-Type: text/plain
   - **Size**: Aumenta mientras se recibe (streaming)
   - **Time**: Depende del modelo

### Application Tab

- **LocalStorage**: Puedes guardar historial (futuro)
- **Cookies**: Se usa para sesiones (si se agrega auth)

## Performance testing

### Medir velocidad del streaming

```javascript
// En DevTools Console
const startTime = performance.now()

// Luego en el último chunk:
const endTime = performance.now()
console.log(`Streaming completado en ${endTime - startTime}ms`)
```

### Monitorear memoria

En DevTools → Memory:

1. Toma snapshot inicial
2. Envía algunos mensajes
3. Toma snapshot final
4. Compara uso de memoria

**Esperado**: Incremento pequeño (< 5MB)

## Testing de responsiveness

### Desktop (1920x1080)
- ✅ Chat ocupa ancho máximo
- ✅ Input está abajo
- ✅ Mensajes bien espaciados

### Tablet (768x1024)
- ✅ Chat se adapta
- ✅ Input legible

### Mobile (375x667 - iPhone)
- ✅ Chat ocupa toda la pantalla
- ✅ Teclado no cubre input
- ✅ Scroll suave

**Para testear en mobile:**
```bash
# En DevTools → Device Toolbar (Ctrl+Shift+M)
# O visita http://localhost:3000 desde celular
```

## Checklist de QA

### Funcionalidad
- [ ] Enviar mensaje con Botón
- [ ] Enviar con Ctrl+Enter
- [ ] Enviar con Cmd+Enter (Mac)
- [ ] Enviar con Enter solo (no funciona, esperado)
- [ ] Ver respuesta completa
- [ ] Auto-scroll funciona
- [ ] Error handling muestra mensajes

### UI/UX
- [ ] Burbujas de usuario (azul, derecha)
- [ ] Burbujas de asistente (gris, izquierda)
- [ ] Loader animado visible
- [ ] Botón deshabilitado mientras carga
- [ ] Texto se rompe correctamente

### Responsive
- [ ] Desktop se ve bien
- [ ] Tablet se ve bien
- [ ] Mobile se ve bien
- [ ] Teclado no cubre input (mobile)

### Performance
- [ ] Sin lag en typing
- [ ] Sin memory leaks
- [ ] Streaming es suave
- [ ] No hay freezes

### Compatibilidad
- [ ] Chrome/Chromium
- [ ] Firefox
- [ ] Safari
- [ ] Edge

## Limpiar cache/datos

Si hay problemas extraños:

```bash
# Limpiar cache Next.js
rm -rf /home/gigpz/chat-frontend/.next

# Limpiar dependencias
rm -rf /home/gigpz/chat-frontend/node_modules
npm install

# Reiniciar todo
npm run dev
```

## Logs útiles

### Backend

```bash
# Ver logs del servidor uvicorn
# Aparecerán en la terminal donde ejecutes:
# python fastapi_app_stream.py

# Ejemplo:
INFO:     127.0.0.1:54321 - "POST /chat/stream HTTP/1.1" 200 OK
INFO:     Application startup complete
```

### Frontend

En DevTools → Console:

```javascript
// Filtrar mensajes personalizados
console.log("%c🤖 Chat", "color: blue; font-weight: bold;")
```

---

**Última actualización**: Diciembre 2025
**Versión**: 1.0
