import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Warplet 3D Generator',
  description: 'Generate animated 3D models from your Warplet NFTs',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

