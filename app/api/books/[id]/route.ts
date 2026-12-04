import { NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^[1-9]\d{0,6}$/.test(id)) return NextResponse.json({ error: 'Identificador inválido.' }, { status: 400 })
  try {
    const response = await fetch(`https://gutenberg.pglaf.org/cache/epub/${id}/pg${id}.txt`, { cache: 'no-store', signal: AbortSignal.timeout(45000) })
    if (!response.ok || !response.body) return NextResponse.json({ error: 'Este livro não está disponível em texto neste espelho.' }, { status: 404 })
    const maxBytes = 3_500_000
    if (Number(response.headers.get('content-length')) > maxBytes) return NextResponse.json({ error: 'Este livro é grande demais para o leitor online.' }, { status: 413 })
    const reader = response.body.getReader()
    const chunks: Uint8Array[] = []
    let size = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.length
      if (size > maxBytes) { await reader.cancel(); return NextResponse.json({ error: 'Este livro é grande demais para o leitor online.' }, { status: 413 }) }
      chunks.push(value)
    }
    const text = new TextDecoder('utf-8').decode(Buffer.concat(chunks))
    if (!text.trim()) throw new Error('Texto vazio')
    return NextResponse.json({ text }, { headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' } })
  } catch {
    return NextResponse.json({ error: 'Não foi possível carregar o livro. Tente novamente.' }, { status: 503 })
  }
}
