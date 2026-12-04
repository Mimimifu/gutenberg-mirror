'use client'

import { useRef, useState } from 'react'
import { useAnnotations } from 'penciled/react'
import type { Annotation } from 'penciled'
import 'penciled/styles.css'
import { Bookmark, Download, Highlighter, Trash2 } from 'lucide-react'

type Props = { bookId: string; title: string; text: string; fontSize: number }

export function AnnotatedBook({ bookId, title, text, fontSize }: Props) {
  const textRef = useRef<HTMLPreElement>(null)
  const [notes, setNotes] = useState<Annotation[]>([])
  const [expanded, setExpanded] = useState(false)
  const [storageError, setStorageError] = useState(false)
  const annotator = useAnnotations(textRef, {
    documentId: `gutenberg-book-${bookId}`,
    storage: 'local',
    colors: [{ name: 'yellow', label: 'Amarelo' }],
    defaultColor: 'yellow',
    notePreview: 'hover',
    labels: {
      toolbar: 'Ferramentas de marcação', highlight: 'Marcar em {color}', note: 'Adicionar nota',
      editNote: 'Editar nota', copy: 'Copiar', copied: 'Copiado', remove: 'Remover marcação',
      noteField: 'Nota', notePlaceholder: 'Escreva uma nota sobre este trecho...', save: 'Salvar',
      cancel: 'Cancelar', position: 'Marcação {index} de {total}: {text}', empty: 'Nenhuma marcação',
    },
    onLoad: setNotes,
    onCreate: annotation => setNotes(current => [...current.filter(item => item.id !== annotation.id), annotation].sort((a, b) => a.start - b.start)),
    onUpdate: annotation => setNotes(current => current.map(item => item.id === annotation.id ? annotation : item)),
    onDelete: annotation => setNotes(current => current.filter(item => item.id !== annotation.id)),
    onError: () => setStorageError(true),
  })

  function downloadSummary() {
    const content = [`${title}\nProject Gutenberg #${bookId}`, ...notes.map((note, index) => `\n${index + 1}. ${note.quote}${note.note ? `\n   Nota: ${note.note}` : ''}`)].join('\n')
    const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `resumo-gutenberg-${bookId}.txt`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return <>
    <section aria-label="Marcações de leitura" className="mt-6 rounded-lg border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3"><Highlighter size={20} className="mt-1 shrink-0 text-primary" /><div><h2 className="font-serif text-lg">Seus trechos importantes</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">Selecione um trecho do livro para marcar ou adicionar uma nota. As marcações ficam neste navegador.</p></div></div>
        <div className="flex flex-wrap gap-2"><button onClick={() => setExpanded(!expanded)} aria-expanded={expanded} className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-medium text-primary hover:bg-muted"><Bookmark size={16} /> Resumo ({notes.length})</button><button onClick={downloadSummary} disabled={!notes.length} className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-medium text-primary hover:bg-muted disabled:opacity-40"><Download size={16} /> Baixar resumo</button></div>
      </div>
      {storageError && <p role="alert" className="mt-3 text-sm text-foreground">Não foi possível salvar as marcações neste navegador. Confira se o armazenamento está disponível.</p>}
      {expanded && <div className="mt-5 border-t border-border pt-4">{notes.length === 0 ? <p className="text-sm text-muted-foreground">Ainda não há trechos marcados neste livro.</p> : <ol className="flex flex-col gap-4">{notes.map(note => <li key={note.id} className="flex items-start justify-between gap-3 rounded-md bg-muted p-4"><div className="min-w-0"><button onClick={() => annotator?.focus(note.id)} className="text-left text-sm font-medium leading-6 text-primary underline decoration-border underline-offset-4">{note.quote}</button>{note.note && <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{note.note}</p>}</div><button onClick={() => annotator?.remove(note.id)} aria-label={`Remover marcação: ${note.quote.slice(0, 40)}`} className="shrink-0 rounded p-1 text-muted-foreground hover:text-foreground"><Trash2 size={16} /></button></li>)}</ol>}</div>}
    </section>
    <article aria-label={`Texto de ${title}`} className="mx-auto my-8 max-w-3xl rounded-lg border border-border bg-card px-6 py-10 shadow-sm sm:px-12 sm:py-14"><pre ref={textRef} className="whitespace-pre-wrap break-words font-serif leading-[1.8] text-foreground" style={{ fontSize }}>{text}</pre></article>
  </>
}
