# 🚀 Guía Rápida - Chat Frontend

## Start rápido (3 pasos)

### 1️⃣ Verificar backend
```bash
# En una terminal, inicia el backend
cd /home/gigpz/proyectos-python
python fastapi_app_stream.py
# O: uvicorn fastapi_app_stream:app --host 0.0.0.0 --port 8000 --reload
```

Debería ver:
```
Uvicorn running on http://0.0.0.0:8000
```

### 2️⃣ Iniciar frontend
```bash
# En otra terminal
cd /home/gigpz/chat-frontend
npm run dev
```

### 3️⃣ Abrir en navegador
```
http://localhost:3000
```

¡Listo! 🎉

---

## 📱 Probar el chat

1. Escribe un mensaje (ej: "¿Cuál es la capital de Francia?")
2. Presiona "Enviar" o Ctrl+Enter
3. Observa la respuesta en streaming (palabra por palabra)
4. Continúa la conversación

---

## 🔧 Stack técnico

| Tecnología | Versión | Propósito |
|------------|---------|----------|
| Next.js | 15 | Framework SSR/CSR |
| React | 19 RC | UI library |
| TypeScript | 5.3+ | Type safety |
| Tailwind CSS | 3.3+ | Styling |
| Node.js | 18+ | Runtime |

---

## 📂 Archivos clave

```
chat-frontend/
├── app/
│   ├── layout.tsx          ← HTML wrapper
│   └── page.tsx            ← Entry point
├── components/
│   ├── ChatInterface.tsx   ← Lógica principal (streaming)
│   ├── ChatMessage.tsx     ← UI mensaje
│   └── ChatInput.tsx       ← Campo entrada
└── .env.local             ← Config URL backend
```

---

## 🎯 Flujo de datos

```
User Input
   ↓
ChatInput.tsx (onChange)
   ↓
ChatInterface.tsx (handleSendMessage)
   ↓
POST /chat/stream
   ↓
ReadableStream.getReader()
   ↓
Decodificar chunks
   ↓
setState (actualizar UI)
   ↓
ChatMessage renderiza
   ↓
Burbujas en pantalla
```

---

## 💡 Tips

- **Atajo**: Usa Ctrl+Enter para enviar rápido
- **Mobile**: Funciona perfecto en celular
- **Responsive**: Se adapta a cualquier tamaño
- **Sin cache**: Cada reload es nueva sesión

---

## ⚡ Comandos útiles

```bash
# Instalar deps (solo primera vez)
npm install

# Dev con hot reload
npm run dev

# Build producción
npm run build
npm start

# Linting
npm run lint

# Limpiar Next.js cache
rm -rf .next
```

---

## 🐛 Errores comunes

| Error | Solución |
|-------|----------|
| CORS error | Verifica que backend tiene CORS |
| Puerto 3000 en uso | `lsof -i :3000` y mata proceso |
| "Cannot GET /" | Asegúrate `npm run dev` está corriendo |
| Backend no responde | Verifica `http://0.0.0.0:8000/docs` |

---

## 📞 URLs importantes

- **Frontend**: http://localhost:3000
- **Backend API**: http://0.0.0.0:8000
- **Docs FastAPI**: http://0.0.0.0:8000/docs
- **Swagger UI**: http://0.0.0.0:8000/swagger

---

## 🎨 Personalizar colores

Edita `tailwind.config.js` linea 8-13:

```javascript
colors: {
  primary: {
    600: '#TU_COLOR',  // ← Azul principal
    700: '#TU_COLOR',  // ← Azul hover
  },
}
```

---

**Fecha**: Diciembre 2025 | **Status**: ✅ Listo para producción
