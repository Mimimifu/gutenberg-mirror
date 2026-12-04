'use client'

import { useEffect } from 'react'
import useSWR from 'swr'
import { ArrowRight, BookOpen, Trash2, WifiOff } from 'lucide-react'

export type Book = { id: string; title: string; author: string; language: string }

const BOOK_CACHE = 'gutenberg-books'
const METADATA_CACHE = 'gutenberg-book-metadata'
const CATALOG_CACHE = 'gutenberg-catalog'

function bookUrl(id: string) {
  return new URL(`/api/books/${id}`, window.location.origin).href
}

async function readOfflineBooks(): Promise<Book[]> {
  if (!('caches' in window)) return []
  const books = await caches.open(BOOK_CACHE)
  const metadata = await caches.open(METADATA_CACHE)
  const catalogs = await caches.open(CATALOG_CACHE)
  const known = new Map<string, Book>()

  for (const request of await catalogs.keys()) {
    try {
      const response = await catalogs.match(request)
      const data = await response?.json()
      if (Array.isArray(data?.books)) {
        for (const book of data.books) known.set(String(book.id), book)
      }
    } catch {
      // Ignore an unreadable cached catalog without hiding the other books.
    }
  }

  const saved: Book[] = []
  for (const request of await books.keys()) {
    const id = new URL(request.url).pathname.match(/^\/api\/books\/(\d+)$/)?.[1]
    if (!id) continue
    try {
      const response = await metadata.match(bookUrl(id))
      const book = response ? await response.json() as Book : known.get(id)
      saved.push(book || { id, title: `Livro #${id}`, author: 'Detalhes indisponíveis', language: '' })
    } catch {
      saved.push(known.get(id) || { id, title: `Livro #${id}`, author: 'Detalhes indisponíveis', language: '' })
    }
  }
  return saved.reverse()
}

export function useOfflineBooks(selected: Book | null, text: string | undefined) {
  const { data = [], isLoading, mutate } = useSWR('offline-books', readOfflineBooks, { revalidateOnFocus: true, shouldRetryOnError: false })

  useEffect(() => {
    if (!selected || !text || !('caches' in window)) return
    let cancelled = false
    async function saveBook() {
      try {
        const books = await caches.open(BOOK_CACHE)
        const metadata = await caches.open(METADATA_CACHE)
        const url = bookUrl(selected!.id)
        if (!await books.match(url)) {
          await books.put(url, new Response(JSON.stringify({ text }), { headers: { 'Content-Type': 'application/json' } }))
          const keys = await books.keys()
          for (const key of keys.slice(0, Math.max(0, keys.length - 20))) await books.delete(key)
        }
        await metadata.put(url, new Response(JSON.stringify(selected), { headers: { 'Content-Type': 'application/json' } }))
        if (!cancelled) await mutate()
      } catch {
        // Reading still works when browser storage is unavailable or full.
      }
    }
    void saveBook()
    return () => { cancelled = true }
  }, [selected, text, mutate])

  async function removeBook(id: string) {
    try {
      const books = await caches.open(BOOK_CACHE)
      const metadata = await caches.open(METADATA_CACHE)
      await Promise.all([books.delete(bookUrl(id)), metadata.delete(bookUrl(id))])
      await mutate()
    } catch {
      await mutate()
    }
  }

  return { books: data, isLoading, removeBook }
}

export function OfflineBooks({ books, isLoading, onOpen, onRemove }: { books: Book[]; isLoading: boolean; onOpen: (book: Book) => void; onRemove: (id: string) => void }) {
  return <section aria-labelledby="offline-heading" className="mt-12 rounded-lg border border-border bg-card p-5 sm:p-6">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-primary"><WifiOff size={19} /></span>
        <div><h2 id="offline-heading" className="font-serif text-2xl">Seus livros offline</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">Livros abertos neste navegador ficam disponíveis para ler sem internet. Até 20 títulos são guardados.</p></div>
      </div>
      <span className="text-sm text-muted-foreground">{books.length} {books.length === 1 ? 'livro salvo' : 'livros salvos'}</span>
    </div>
    {isLoading ? <p className="pt-6 text-sm text-muted-foreground" role="status">Verificando livros salvos...</p> : books.length === 0 ? <p className="pt-6 text-sm leading-6 text-muted-foreground">Nenhum livro salvo ainda. Abra um livro enquanto estiver conectado para encontrá-lo aqui depois.</p> : <ul className="mt-5 divide-y divide-border">{books.map(book => <li key={book.id} className="flex flex-wrap items-center justify-between gap-4 py-4"><div className="flex min-w-0 items-start gap-3"><BookOpen size={18} className="mt-1 shrink-0 text-primary" /><div className="min-w-0"><h3 className="font-serif text-lg leading-snug">{book.title}</h3><p className="mt-1 text-sm text-muted-foreground">{book.author}</p></div></div><div className="flex items-center gap-4"><button onClick={() => onOpen(book)} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Ler livro <ArrowRight size={15} /></button><button onClick={() => onRemove(book.id)} aria-label={`Remover ${book.title} dos livros offline`} title="Remover livro offline" className="rounded p-2 text-muted-foreground hover:bg-muted hover:text-foreground"><Trash2 size={17} /></button></div></li>)}</ul>}
  </section>
}
