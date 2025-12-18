import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "AI Chat Assistant Legal",
  description: "Modern chat interface powered by AI",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className="h-screen w-screen overflow-hidden">
        {children}
      </body>
    </html>
  )
}
