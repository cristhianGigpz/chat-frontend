# 🏛️ Arquitectura del Chat Frontend

## Diagrama de componentes

```
┌─────────────────────────────────────────────────────────┐
│                      Browser/Client                      │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  ┌──────────────────────────────────────────────────┐   │
│  │            layout.tsx (RootLayout)               │   │
│  │  - HTML wrapper                                  │   │
│  │  - Metadata                                      │   │
│  │  - Styles globales                              │   │
│  └───────────────┬──────────────────────────────────┘   │
│                  │                                        │
│  ┌───────────────▼──────────────────────────────────┐   │
│  │            page.tsx (HomePage)                   │   │
│  │  - Renderiza ChatInterface                       │   │
│  │  - Layout container                             │   │
│  └───────────────┬──────────────────────────────────┘   │
│                  │                                        │
│  ┌───────────────▼──────────────────────────────────┐   │
│  │      ChatInterface ("use client")                │   │
│  │  ✓ Estado mensajes (useState)                    │   │
│  │  ✓ Referencias DOM (useRef)                      │   │
│  │  ✓ Auto-scroll (useEffect)                       │   │
│  │  ✓ Lógica streaming (fetch + ReadableStream)    │   │
│  │  ✓ Manejo de errores                            │   │
│  │                                                  │   │
│  │  ┌──────────────┐  ┌────────────────────────┐  │   │
│  │  │ ChatMessage  │  │ ChatInput              │  │   │
│  │  ├──────────────┤  ├────────────────────────┤  │   │
│  │  │ user bubble  │  │ textarea + button      │  │   │
│  │  │ assistant    │  │ event handlers         │  │   │
│  │  │ messages     │  │ Ctrl+Enter support     │  │   │
│  │  │ auto-scroll  │  │ textarea auto-resize   │  │   │
│  │  └──────────────┘  └────────────────────────┘  │   │
│  └──────────────────────────────────────────────────┘   │
│                                                           │
└───────────────────────────┬───────────────────────────────┘
                            │
                   HTTP POST Streaming
                            │
        ┌───────────────────┴────────────────────┐
        │                                         │
        ▼                                         ▼
┌──────────────────────┐              ┌──────────────────────┐
│   FastAPI Backend    │              │  OpenAI API (ext)    │
│  /chat/stream        │              │  gpt-4o              │
│  CORS enabled        │───────────→  │  async streaming     │
│  Uvicorn             │              │                      │
└──────────────────────┘              └──────────────────────┘
```

## Flujo de datos (Streaming)

```
┌─────────────────────────────────────────────────────────────────┐
│                    FLUJO DE STREAMING                           │
└─────────────────────────────────────────────────────────────────┘

Usuario escribe:
"¿Cuál es el significado de la vida?"
    │
    ▼
[ENTER] → ChatInput.onSendMessage()
    │
    ▼
ChatInterface.handleSendMessage(userMessage)
    │
    ├─ Agregar mensaje del usuario al estado
    ├─ Mostrar bubble del usuario
    ├─ Crear bubble vacío para asistente
    │
    ▼
fetch("http://0.0.0.0:8000/chat/stream", {
  method: "POST",
  body: JSON.stringify({
    message: userMessage,
    history: formatHistory()  // Mensaje anterior + historial
  })
})
    │
    ▼
response.body.getReader()
    │
    ├─ Decodificar chunks
    ├─ Acumular texto
    │
    ▼
STREAMING COMIENZA:
    │
    ├─ Chunk 1: "El"
    │  ├─ setState({ content: "El" })
    │  └─ Render ChatMessage → "El"
    │
    ├─ Chunk 2: " significado"
    │  ├─ setState({ content: "El significado" })
    │  └─ Render ChatMessage → "El significado"
    │
    ├─ Chunk 3: " de la vida"
    │  ├─ setState({ content: "El significado de la vida" })
    │  └─ Render ChatMessage → "El significado de la vida"
    │
    ├─ Chunk 4: " es..."
    │  └─ (continúa...)
    │
    └─ [DONE] reader.done === true
       └─ Mostrar respuesta completa
```

## Estructura de estados (ChatInterface.tsx)

```typescript
// Estado interno
const [messages, setMessages] = useState<Message[]>([
  // Array de mensajes intercalados
  {
    id: "1",
    role: "user",
    content: "Hola"
  },
  {
    id: "2",
    role: "assistant",
    content: "¡Hola! ¿Cómo estás?"
  }
])

const [isLoading, setIsLoading] = useState(false)  // Indicador de carga
const [error, setError] = useState<string | null>(null)  // Error message
```

## Ciclo de componentes

### ChatInterface (padre - maneja lógica)

```
┌─ render
├─ UseEffect: auto-scroll cuando messages cambia
├─ handleSendMessage: lógica streaming
│  ├─ Validar entrada
│  ├─ Agregar mensaje user
│  ├─ Hacer fetch
│  ├─ Leer stream
│  ├─ Actualizar estado (streaming)
│  └─ Error handling
└─ render hijos (ChatMessage + ChatInput)
```

### ChatMessage (hijo - solo presentación)

```
Recibe: { message }

Props
  ├─ id (usado como key)
  ├─ role ("user" | "assistant")
  └─ content (texto)

Render
  └─ Burbuja de chat
     ├─ Estilo diferente por role
     ├─ Alineación derecha/izquierda
     └─ Texto con word-break
```

### ChatInput (hijo - captura entrada)

```
Recibe: { onSendMessage, isLoading }

Eventos
  ├─ onChange: actualizar estado local (input)
  ├─ onKeyDown: detectar Ctrl+Enter
  └─ onSubmit: enviar mensaje

Comportamientos
  ├─ Textarea auto-resize
  ├─ Button disabled cuando isLoading
  └─ Placeholder con hint
```

## Gestión de errores

```
try {
  ├─ fetch("/chat/stream")
  │  └─ if (!response.ok) → throw Error
  │
  ├─ response.body.getReader()
  │  └─ if (!reader) → throw Error
  │
  └─ while (true) {
      const { done, value } = reader.read()
      └─ decode → setState
    }
}
catch (err) {
  ├─ setError(err.message)
  ├─ Remover last message (asistente)
  └─ Mostrar error banner
}
finally {
  └─ setIsLoading(false)
}
```

## Patrones utilizados

### 1. Custom Hook Pattern (potencial futuro)

```typescript
// No implementado aún, pero posible:
const useStreamingChat = () => {
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  
  const sendMessage = useCallback(async (msg) => {
    // lógica aquí
  }, [])
  
  return { messages, isLoading, sendMessage }
}
```

### 2. Separation of Concerns

```
ChatInterface (lógica, estado)
├─ ChatMessage (presentación)
└─ ChatInput (entrada)
```

### 3. TypeScript Interfaces

```typescript
interface Message {
  id: string
  role: "user" | "assistant"
  content: string
}

// Usado para type-safety en todo el flujo
```

## Performance optimizations

✅ Componentes funcionales (React 19)
✅ Memoization con useRef (para DOM nodes)
✅ Conditional rendering (no renderiza si no hay mensajes)
✅ useCallback (potencial para ChatMessage)
✅ CSS animations en lugar de JS (loader)

## Escalabilidad futura

```
Posibles mejoras:
├─ Custom hooks (useStreamingChat, useChatHistory)
├─ Context API (para estado global)
├─ Redux (si crece mucho)
├─ Persistencia (localStorage/IndexedDB)
├─ PWA (service workers, offline)
├─ Markdown rendering en mensajes
├─ Upload de archivos
├─ Typing indicators
└─ Voice input/output
```

---

**Versión**: 1.0 | **Fecha**: Diciembre 2025
