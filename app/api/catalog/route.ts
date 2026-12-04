import { NextResponse } from 'next/server'

const SOURCE = 'https://mirrors.dotsrc.org/kiwix/zim/gutenberg/'

export async function GET() {
  try {
    const response = await fetch(SOURCE, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(15000) })
    if (!response.ok) throw new Error('Fonte indisponível')
    const html = await response.text()
    const rows = [...html.matchAll(/<tr><td class="link"><span href="(gutenberg_[a-z0-9_-]+\.zim)"[^>]*>[^<]*<\/span><\/td><td class="size">\s*([^<]+)<\/td><td class="date">\s*([^<]+)<\/td><\/tr>/gi)]
    const files = rows.map((row) => {
      const match = row[1].match(/^gutenberg_([a-z]+)_(.+)_(\d{4}-\d{2})\.zim$/i)
      if (!match) return null
      return { name: row[1], language: match[1], collection: match[2], version: match[3], size: row[2].trim(), modified: row[3].trim(), url: SOURCE + encodeURIComponent(row[1]) }
    }).filter(Boolean)
    if (!files.length) throw new Error('Índice da fonte em formato inesperado')
    return NextResponse.json({ files, fetchedAt: new Date().toISOString() }, { headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=3600' } })
  } catch {
    return NextResponse.json({ error: 'Não foi possível consultar o catálogo original. Tente novamente mais tarde.' }, { status: 503 })
  }
}
