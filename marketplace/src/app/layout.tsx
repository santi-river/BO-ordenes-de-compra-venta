import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Marketplace Atributos Ambientales",
  description: "Marketplace de tokens de atributos ambientales",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" className="dark">
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  )
}
