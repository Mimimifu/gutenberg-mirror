import type { Metadata } from 'next'
import { OnlineLibrary } from '@/components/online-library'

export const metadata: Metadata = {
  title: 'Ler online | Gutenberg Archive',
  description: 'Encontre e leia livros do Project Gutenberg no navegador.',
}

export default function ReadPage() {
  return <OnlineLibrary />
}
