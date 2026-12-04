import { gunzipSync } from 'node:zlib'
import { parse } from 'csv-parse/sync'
import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const maxDuration = 60

type Book = { id: string; title: string; author: string; language: string }
type CatalogRow = { 'Text#': string; Type: string; Title: string; Language: string; Authors: string }

let catalog: { books: Book[]; expires: number } | undefined
let pending: Promise<Book[]> | undefined

async function getBooks(): Promise<Book[]> {
  if (catalog && catalog.expires > Date.now()) return catalog.books
  if (!pending) {
    pending = (async () => {
      const response = await fetch('https://gutenberg.pglaf.org/cache/epub/feeds/pg_catalog.csv.gz', { cache: 'no-store', signal: AbortSignal.timeout(55000) })
      if (!response.ok) throw new Error('Catálogo indisponível')
      const csv = gunzipSync(Buffer.from(await response.arrayBuffer())).toString('utf8')
      const rows = parse(csv, { columns: true, skip_empty_lines: true, relax_column_count: true, bom: true }) as CatalogRow[]
      const books = rows.filter(row => row.Type === 'Text' && /^\d+$/.test(row['Text#']) && row.Title).map(row => ({
        id: row['Text#'],
        title: row.Title.replace(/\s+/g, ' ').trim(),
        author: row.Authors?.replace(/\s+/g, ' ').trim() || 'Autoria não informada',
        language: row.Language || 'Não informado',
      }))
      if (!books.length) throw new Error('Catálogo vazio')
      catalog = { books, expires: Date.now() + 24 * 60 * 60 * 1000 }
      return books
    })().finally(() => { pending = undefined })
  }
  return pending
}

const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('q')?.trim().slice(0, 160) || ''
  const language = request.nextUrl.searchParams.get('language') || 'pt'
  const rawPage = Number(request.nextUrl.searchParams.get('page') || '1')
  const page = Number.isSafeInteger(rawPage) ? Math.min(Math.max(rawPage, 1), 10000) : 1
  try {
    const books = await getBooks()
    const terms = normalize(query).split(/\s+/).filter(Boolean)
    const matches = books.filter(book => (language === 'all' || book.language.split(/[;, ]+/).includes(language)) && terms.every(term => normalize(`${book.title} ${book.author}`).includes(term)))
    const pageSize = 24
    return NextResponse.json({ books: matches.slice((page - 1) * pageSize, page * pageSize), total: matches.length, page, pageSize }, { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } })
  } catch {
    return NextResponse.json({ error: 'Não foi possível consultar o catálogo bibliográfico agora.' }, { status: 503 })
  }
}
