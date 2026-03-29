import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Blockchain Node — Red Académica',
  description: 'Nodo de la red blockchain para gestión de grados académicos',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
