import type { Metadata, Viewport } from 'next'
import { Geist, Lora } from 'next/font/google'
import './globals.css'
import { ServiceWorker } from '@/components/service-worker'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const lora = Lora({ subsets: ['latin'], variable: '--font-lora' })

export const metadata: Metadata = {
  title: 'Gutenberg Archive — Uma biblioteca para todos',
  description: 'Leia livros do Project Gutenberg online ou explore arquivos ZIM para leitura offline.',
}
export const viewport: Viewport = { themeColor: '#172e2c' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR" className={`bg-background ${geist.variable} ${lora.variable}`}><body className="font-sans antialiased"><ServiceWorker />{children}</body></html>
}
