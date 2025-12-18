# 🤖 AI Chat Frontend

Interfaz web moderna, responsiva y minimalista para un asistente de IA con streaming en tiempo real. Construida con Next.js 15, TypeScript y Tailwind CSS.

## 🎯 Características principales

✅ **Chat en tiempo real** con streaming de respuestas token por token  
✅ **Interfaz responsiva** perfectamente ajustada a desktop y mobile  
✅ **Auto-scroll inteligente** al final de la conversación  
✅ **Indicador de carga** visual mientras se genera la respuesta  
✅ **Manejo robusto de errores** con mensajes claros al usuario  
✅ **Historial de conversación** persistente durante la sesión  
✅ **Diseño minimalista y moderno** con gradientes y animaciones  
✅ **Soporte para Markdown** en futuros desarrollos  

## 🚀 Tecnologías

- **Next.js 15** - Framework React con App Router
- **TypeScript** - Type safety y mejor DX
- **Tailwind CSS** - Utility-first CSS framework
- **React 19** - Hooks y componentes funcionales
- **HTTP Streaming** - Respuestas en tiempo real sin WebSockets

## 📋 Requisitos previos

- **Node.js** 18+ ([descargar](https://nodejs.org/))
- **npm** 9+ (incluido con Node.js)
- **Backend FastAPI** corriendo en `http://0.0.0.0:8000`

## 🛠️ Instalación y setup

### 1. Clonar o descargar el proyecto

```bash
cd /home/gigpz/chat-frontend
```

### 2. Instalar dependencias (ya hecho ✅)

```bash
npm install
```

### 3. Configurar variables de entorno

El archivo `.env.local` ya está creado. Si necesitas cambiar la URL del backend:

```env
NEXT_PUBLIC_BACKEND_URL=http://0.0.0.0:8000
```

### 4. Ejecutar en modo desarrollo

```bash
npm run dev
```

La aplicación estará disponible en: **http://localhost:3000**

## 📦 Scripts disponibles

```bash
# Desarrollo (con hot reload)
npm run dev

# Build para producción
npm run build

# Ejecutar servidor producción
npm start

# Linting (verificar código)
npm run lint
```

## 🏗️ Estructura del proyecto

```
chat-frontend/
├── app/
│   ├── globals.css              # Estilos globales y animaciones
│   ├── layout.tsx               # Layout raíz (HTML wrapper)
│   └── page.tsx                 # Página principal
├── components/
│   ├── ChatInterface.tsx        # Componente principal (lógica de chat)
│   ├── ChatMessage.tsx          # Componente de burbujas de mensaje
│   └── ChatInput.tsx            # Componente de entrada de texto
├── .env.local                   # Variables de entorno
├── .gitignore                   # Git ignore rules
├── package.json                 # Dependencias del proyecto
├── tsconfig.json                # Configuración TypeScript
├── next.config.js               # Configuración Next.js
├── tailwind.config.js           # Tema de Tailwind
├── postcss.config.js            # PostCSS config
└── README.md                    # Este archivo
```

## 🔌 Integración con Backend

### Endpoint esperado

```
POST http://0.0.0.0:8000/chat/stream
Content-Type: application/json
```

### Body enviado

```json
{
  "message": "Tu pregunta aquí",
  "history": [
    {
      "role": "system",
      "content": "Eres un asistente útil que habla en español."
    },
    {
      "role": "user",
      "content": "¿Cuál es la capital de Francia?"
    },
    {
      "role": "assistant",
      "content": "La capital de Francia es París..."
    }
  ]
}
```

### Respuesta

Stream de texto plano con chunks de la respuesta del AI.

## 💬 Cómo funciona el streaming

1. El usuario escribe un mensaje y presiona "Enviar"
2. Se envía una solicitud POST al backend
3. La respuesta se recibe como un stream (ReadableStream)
4. Se lee con `response.body.getReader()` para obtener chunks
5. Cada chunk se decodifica y se agrega al último mensaje
6. La UI se actualiza en tiempo real (token por token)

### Código clave (ChatInterface.tsx)

```typescript
const reader = response.body?.getReader()
const decoder = new TextDecoder()

while (true) {
  const { done, value } = await reader.read()
  if (done) break
  
  const chunk = decoder.decode(value, { stream: true })
  // Actualizar UI con el chunk...
}
```

## ⌨️ Atajos de teclado

| Atajo | Acción |
|-------|--------|
| **Ctrl+Enter** / **Cmd+Enter** | Enviar mensaje |
| **Enter** | Nueva línea (sin Ctrl) |
| **Tab** | Navegar entre elementos |

## 🎨 Personalización del diseño

### Cambiar colores primarios

Edita `tailwind.config.js`:

```javascript
theme: {
  extend: {
    colors: {
      primary: {
        50: '#f0f9ff',
        100: '#e0f2fe',
        500: '#0ea5e9',    // ← Cambiar color principal
        600: '#0284c7',
        700: '#0369a1',
      },
    },
  },
}
```

### Cambiar fuentes

En `app/globals.css`:

```css
body {
  font-family: 'Tu fuente aquí', sans-serif;
}
```

## 🐛 Troubleshooting

### Error: "CORS error" o "Access to XMLHttpRequest blocked"

**Solución**: Asegúrate que el backend FastAPI tenga CORS habilitado:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # O especifica ["http://localhost:3000"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

**Ya está configurado en**: `/home/gigpz/proyectos-python/fastapi_app_stream.py` ✅

### Error: "Conexión rechazada" o "ERR_CONNECTION_REFUSED"

Verifica que el backend está corriendo:

```bash
# En otra terminal
cd /home/gigpz/proyectos-python
python fastapi_app_stream.py

# O con uvicorn
uvicorn fastapi_app_stream:app --host 0.0.0.0 --port 8000 --reload
```

Luego test con:

```bash
curl http://0.0.0.0:8000/docs
```

### Error: "No se puede conectar a localhost:3000"

```bash
# Asegúrate de estar en el directorio correcto
cd /home/gigpz/chat-frontend

# Ejecuta el servidor de desarrollo
npm run dev

# Abre en navegador
# http://localhost:3000
```

### El chat no muestra mensajes

1. Verifica la consola del navegador (F12)
2. Revisa la pestaña "Network" para ver las solicitudes
3. Asegúrate que el backend está respondiendo correctamente

## 📚 Componentes principales

### ChatInterface.tsx

Componente principal que maneja:
- Estado de mensajes
- Lógica de streaming
- Auto-scroll
- Formateo del historial

### ChatMessage.tsx

Componente funcional que renderiza:
- Burbujas de usuario (derecha, azul)
- Burbujas del asistente (izquierda, gris)
- Saltos de línea y formateo de texto

### ChatInput.tsx

Componente de entrada que incluye:
- Textarea con auto-resize
- Botón de envío
- Indicador de carga
- Atajo Ctrl+Enter

## 📝 Notas de desarrollo

- ✅ **Client Component**: Usa `"use client"` por el manejo de hooks
- ✅ **TypeScript Strict**: Configurado en `tsconfig.json`
- ✅ **No requiere autenticación** (para desarrollo)
- ✅ **No usa WebSockets** (solo HTTP streaming)
- ✅ **Responsive**: Mobile-first approach
- ✅ **Accesible**: Semántica HTML correcta

## 🚀 Deployment

### Vercel (recomendado)

```bash
npm run build
# Luego hacer push a GitHub y conectar con Vercel
```

### Self-hosted

```bash
npm run build
npm start

# O con PM2
pm2 start "npm start" --name "chat-frontend"
```

## 📄 Licencia

MIT - Libre para usar en proyectos personales y comerciales

---

**Creado** 🎉 Diciembre 2025 | **Status**: Producción lista ✨
