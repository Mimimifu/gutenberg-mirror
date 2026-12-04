import type { Metadata, Viewport } from 'next'
import { Geist, Lora } from 'next/font/google'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const lora = Lora({ subsets: ['latin'], variable: '--font-lora' })

export const metadata: Metadata = {
  title: 'Gutenberg Archive — Uma biblioteca para todos',
  description: 'Explore os arquivos ZIM do Project Gutenberg por idioma e baixe coleções para leitura offline.',
}
export const viewport: Viewport = { themeColor: '#172e2c' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR" className={`bg-background ${geist.variable} ${lora.variable}`}><body className="font-sans antialiased">{children}</body></html>
}
