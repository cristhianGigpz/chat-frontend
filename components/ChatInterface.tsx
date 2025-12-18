"use client"

import { useState, useRef, useEffect } from "react"
import ChatMessage from "./ChatMessage"
import ChatInput from "./ChatInput"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
}

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000"

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Auto-scroll al final del chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  /**
   * Convierte el historial de mensajes al formato esperado por el backend
   */
  const formatHistory = (): Array<{ role: string; content: string }> => {
    return messages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }))
  }

  /**
   * Maneja el envío de mensajes y el streaming de la respuesta
   */
  const handleSendMessage = async (userMessage: string) => {
    if (!userMessage.trim()) return

    // Agregar mensaje del usuario
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: userMessage,
    }
    setMessages((prev) => [...prev, userMsg])
    setIsLoading(true)
    setError(null)

    try {
      // Realizar la solicitud POST al backend
      const response = await fetch(`${BACKEND_URL}/chat/stream`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          history: formatHistory(),
        }),
      })

      if (!response.ok) {
        throw new Error(`Error: ${response.status} ${response.statusText}`)
      }

      // Crear mensaje del asistente vacío
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "",
      }
      setMessages((prev) => [...prev, assistantMsg])

      // Procesar el streaming
      const reader = response.body?.getReader()
      if (!reader) throw new Error("No se pudo leer la respuesta")

      const decoder = new TextDecoder()
      let fullContent = ""

      while (true) {
        const { done, value } = await reader.read()

        if (done) break

        // Decodificar el chunk y agregarlo
        const chunk = decoder.decode(value, { stream: true })
        fullContent += chunk

        // Actualizar el contenido del último mensaje (asistente)
        setMessages((prev) => {
          const updated = [...prev]
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            content: fullContent,
          }
          return updated
        })
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Error al conectar con el servidor"
      setError(errorMessage)
      console.error("Error:", err)

      // Remover el último mensaje del asistente si hay error
      setMessages((prev) => prev.slice(0, -1))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      ref={containerRef}
      className="w-full max-w-2xl h-screen sm:h-[600px] flex flex-col bg-white rounded-lg sm:rounded-2xl shadow-xl overflow-hidden"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white px-6 py-4 flex-shrink-0">
        <h1 className="text-2xl font-bold">AI Assistant Legal</h1>
        <p className="text-primary-100 text-sm mt-1">
          Powered by OpenAI | Real-time streaming
        </p>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-center text-gray-500">
            <div>
              <svg
                className="w-16 h-16 mx-auto mb-4 text-gray-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
              <p className="text-lg font-medium">Comienza una conversación</p>
              <p className="text-sm mt-2">
                Escribe un mensaje para empezar a chatear
              </p>
            </div>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {isLoading && messages[messages.length - 1]?.role === "assistant" && (
              <div className="flex gap-2 items-center text-primary-600 text-sm mt-4">
                <div className="flex gap-1">
                  <div className="w-2 h-2 rounded-full bg-primary-600 animate-bounce" />
                  <div className="w-2 h-2 rounded-full bg-primary-600 animate-bounce delay-100" />
                  <div className="w-2 h-2 rounded-full bg-primary-600 animate-bounce delay-200" />
                </div>
                <span>Generando respuesta...</span>
              </div>
            )}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                <strong>Error:</strong> {error}
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input Area */}
      <ChatInput
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
      />
    </div>
  )
}
