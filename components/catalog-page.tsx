'use client'

import { useMemo, useState } from 'react'
import useSWR from 'swr'
import { ArrowDownToLine, ArrowRight, BookOpen, Check, ChevronDown, Database, ExternalLink, Globe2, HardDriveDownload, LibraryBig, RefreshCw, Search, ShieldCheck, X } from 'lucide-react'
import { fetchCatalog, languageName, type CatalogFile } from '@/lib/catalog'

const priorities: Record<string, number> = { pt: 0, en: 1, es: 2, fr: 3, de: 4, mul: 5 }
const tabs = [
  { label: 'Todos os arquivos', value: 'all' },
  { label: 'Português', value: 'pt' },
  { label: 'Inglês', value: 'en' },
  { label: 'Outros idiomas', value: 'other' },
]

function fileTitle(file: CatalogFile) {
  if (file.collection === 'all') return `Gutenberg em ${languageName(file.language)}`
  if (file.collection.startsWith('lcc-')) return `Gutenberg em ${languageName(file.language)} · ${file.collection.toUpperCase()}`
  return `Gutenberg em ${languageName(file.language)} · ${file.collection}`
}

function FileRow({ file }: { file: CatalogFile }) {
  return (
    <article className="flex flex-col gap-4 border-b border-border px-5 py-5 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="flex min-w-0 items-start gap-4">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-md bg-muted text-primary"><BookOpen size={20} strokeWidth={1.6} /></div>
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2"><h3 className="text-[15px] font-semibold text-foreground">{fileTitle(file)}</h3>{file.language === 'pt' && <span className="rounded-sm bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">Em destaque</span>}</div>
          <p className="break-all text-[13px] leading-5 text-muted-foreground">{file.name}</p>
          <p className="text-[13px] text-muted-foreground sm:hidden">{file.size} · {file.version}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-6 pl-15 sm:justify-end sm:pl-0">
        <div className="hidden min-w-20 flex-col gap-1 text-right sm:flex"><span className="text-sm font-medium">{file.size}</span><span className="text-xs text-muted-foreground">{file.version}</span></div>
        <a href={file.url} className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-muted" aria-label={`Baixar ${file.name} da fonte original`}><ArrowDownToLine size={16} /> Baixar</a>
      </div>
    </article>
  )
}

export function CatalogPage() {
  const { data, error, isLoading, mutate } = useSWR('catalog', () => fetchCatalog(), { revalidateOnFocus: false, revalidateOnReconnect: false, shouldRetryOnError: false })
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState('all')
  const [sort, setSort] = useState('relevant')
  const [visible, setVisible] = useState(12)
  const [refreshing, setRefreshing] = useState(false)
  const [refreshError, setRefreshError] = useState(false)
  const files = data?.files ?? []
  const languages = new Set(files.map(file => file.language)).size
  const results = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('pt-BR')
    return files.filter(file => {
      const matchesTab = tab === 'all' || (tab === 'other' ? !['pt', 'en'].includes(file.language) : file.language === tab)
      return matchesTab && (!normalized || `${file.name} ${languageName(file.language)} ${file.language}`.toLocaleLowerCase('pt-BR').includes(normalized))
    }).sort((a, b) => {
      if (sort === 'name') return fileTitle(a).localeCompare(fileTitle(b), 'pt-BR') || b.version.localeCompare(a.version)
      if (sort === 'recent') return b.modified.localeCompare(a.modified)
      return (priorities[a.language] ?? 10) - (priorities[b.language] ?? 10) || (a.collection === 'all' ? -1 : 0) - (b.collection === 'all' ? -1 : 0) || b.version.localeCompare(a.version) || a.name.localeCompare(b.name)
    })
  }, [files, query, tab, sort])

  async function refresh() {
    setRefreshing(true); setRefreshError(false)
    try { await mutate(await fetchCatalog(true), { revalidate: false }) } catch { setRefreshError(true) } finally { setRefreshing(false) }
  }
  const changeTab = (value: string) => { setTab(value); setVisible(12) }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">
          <a href="#inicio" className="flex items-center gap-3" aria-label="Gutenberg Archive, início"><span className="flex size-9 items-center justify-center rounded bg-primary text-primary-foreground"><BookOpen size={20} strokeWidth={1.8} /></span><span className="flex flex-col leading-tight"><span className="font-serif text-[17px] font-semibold tracking-tight">Gutenberg</span><span className="text-[10px] font-semibold uppercase tracking-[0.19em] text-muted-foreground">Archive</span></span></a>
          <nav aria-label="Navegação principal" className="hidden items-center gap-8 text-sm font-medium text-muted-foreground md:flex"><a href="/ler" className="hover:text-primary">Ler online</a><a href="#catalogo" className="text-primary">Explorar acervo</a><a href="#como-funciona" className="hover:text-primary">Como funciona</a><a href="https://www.gutenberg.org/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-primary">Project Gutenberg <ExternalLink size={13} /></a></nav>
          <a href="#catalogo" className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90">Explorar <ArrowRight size={15} /></a>
        </div>
      </header>

      <main id="inicio">
        <section className="bg-primary text-primary-foreground">
          <div className="mx-auto flex min-h-[340px] max-w-7xl flex-col md:flex-row">
            <div className="flex flex-1 flex-col items-start justify-center gap-5 px-5 py-14 lg:px-8 lg:py-16">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary-foreground/75"><span className="size-1.5 rounded-full bg-accent" /> Conhecimento sem fronteiras</div>
              <h1 className="max-w-xl text-balance font-serif text-4xl leading-[1.15] tracking-tight sm:text-5xl lg:text-[54px]">Uma biblioteca inteira, <span className="italic text-accent">ao seu alcance.</span></h1>
              <p className="max-w-lg text-pretty text-[15px] leading-7 text-primary-foreground/75">Leia livros do Project Gutenberg no navegador ou baixe coleções para descobrir mesmo sem conexão.</p>
              <div className="mt-1 flex flex-wrap items-center gap-4"><a href="/ler" className="inline-flex items-center gap-3 rounded-md bg-card px-5 py-3 text-sm font-semibold text-primary hover:bg-muted">Ler online <ArrowRight size={16} /></a><a href="#catalogo" className="inline-flex items-center gap-2 text-sm font-semibold text-primary-foreground hover:underline">Explorar arquivos ZIM <ArrowRight size={16} /></a></div>
            </div>
            <div className="relative min-h-48 overflow-hidden md:w-[43%] lg:w-[46%]"><div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "linear-gradient(90deg, rgba(36,75,67,.46), rgba(36,75,67,.04)), url('/library.png')" }} /><div className="absolute bottom-5 right-6 hidden text-[11px] uppercase tracking-[0.16em] text-primary-foreground/75 md:block">Um mundo de histórias</div></div>
          </div>
        </section>

        <section aria-label="Informações do acervo" className="border-b border-border bg-card"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-5 px-5 py-5 lg:px-8"><div className="flex items-center gap-3"><LibraryBig className="text-primary" size={20} /><span className="text-sm"><strong>{data ? `${files.length} arquivos` : 'Catálogo aberto'}</strong><span className="ml-2 text-muted-foreground">para explorar</span></span></div><div className="flex items-center gap-3"><Globe2 className="text-primary" size={20} /><span className="text-sm"><strong>{data ? `${languages} idiomas` : 'Vários idiomas'}</strong><span className="ml-2 text-muted-foreground">em um só lugar</span></span></div><div className="flex items-center gap-3"><HardDriveDownload className="text-primary" size={20} /><span className="text-sm"><strong>Leitura offline</strong><span className="ml-2 text-muted-foreground">com Kiwix</span></span></div><div className="hidden items-center gap-2 text-xs text-muted-foreground lg:flex"><Check size={15} className="text-primary" /> Acesso gratuito</div></div></section>

        <section id="catalogo" className="mx-auto max-w-7xl scroll-mt-6 px-5 py-14 lg:px-8 lg:py-16">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end"><div className="flex flex-col gap-2"><span className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">O acervo</span><h2 className="font-serif text-3xl tracking-tight sm:text-4xl">Encontre sua próxima descoberta.</h2><p className="text-sm leading-6 text-muted-foreground">Navegue pelas coleções disponíveis e leve a leitura com você.</p></div><div className="flex flex-col items-start gap-1 md:items-end"><button type="button" onClick={refresh} disabled={refreshing} className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline disabled:opacity-60"><RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} /> {refreshing ? 'Consultando...' : 'Consultar novamente'}</button><span className="text-xs text-muted-foreground">Índice em cache por até 24 horas</span></div></div>
          {refreshError && <p role="alert" className="mt-4 text-sm text-primary">Não foi possível atualizar. O catálogo exibido permanece disponível.</p>}
          <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div className="flex flex-wrap gap-1" aria-label="Filtrar idioma">{tabs.map(item => <button key={item.value} type="button" aria-pressed={tab === item.value} onClick={() => changeTab(item.value)} className={`rounded-md px-4 py-2.5 text-sm font-medium transition-colors ${tab === item.value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}>{item.label}</button>)}</div><div className="flex flex-col gap-3 sm:flex-row"><label className="flex min-w-0 items-center gap-2 rounded-md border border-border bg-card px-3 text-muted-foreground sm:w-64"><Search size={17} /><span className="sr-only">Buscar arquivos ou idiomas</span><input value={query} onChange={event => { setQuery(event.target.value); setVisible(12) }} placeholder="Buscar arquivos ou idiomas..." className="h-11 w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground" />{query && <button onClick={() => setQuery('')} aria-label="Limpar busca"><X size={15} /></button>}</label><label className="relative flex items-center rounded-md border border-border bg-card px-3 text-foreground"><span className="sr-only">Ordenar arquivos</span><select value={sort} onChange={event => setSort(event.target.value)} className="h-11 w-full appearance-none bg-transparent pr-7 text-sm outline-none"><option value="relevant">Mais relevantes</option><option value="recent">Mais recentes</option><option value="name">Nome A–Z</option></select><ChevronDown size={15} className="pointer-events-none absolute right-3 text-muted-foreground" /></label></div></div>
          <div className="mt-5 flex items-center justify-between text-xs text-muted-foreground"><p>{isLoading ? 'Carregando catálogo...' : data ? `${results.length} ${results.length === 1 ? 'arquivo encontrado' : 'arquivos encontrados'}` : 'Catálogo indisponível'}</p><p className="hidden sm:block">Formato ZIM · Download da fonte original</p></div>
          <div className="mt-3 overflow-hidden rounded-lg border border-border bg-card">{isLoading ? <p className="px-6 py-12 text-center text-sm text-muted-foreground">Consultando o catálogo da fonte...</p> : error && !data ? <div className="flex flex-col items-center gap-3 px-6 py-12 text-center"><p className="text-sm text-muted-foreground">Não foi possível carregar o catálogo. Verifique sua conexão e tente novamente.</p><button onClick={() => mutate()} className="text-sm font-medium text-primary underline">Tentar novamente</button></div> : results.length ? results.slice(0, visible).map(file => <FileRow key={file.name} file={file} />) : <p className="px-6 py-12 text-center text-sm text-muted-foreground">Nenhum arquivo encontrado. Experimente outra busca.</p>}</div>
          {visible < results.length && <div className="mt-6 flex justify-center"><button type="button" onClick={() => setVisible(value => value + 12)} className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-5 py-3 text-sm font-medium text-foreground hover:bg-muted">Mostrar mais arquivos <ChevronDown size={16} /></button></div>}
        </section>

        <section id="como-funciona" className="border-t border-border bg-muted"><div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-12 md:flex-row md:items-start md:justify-between lg:px-8"><div className="max-w-sm"><span className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Simples e acessível</span><h2 className="mt-3 font-serif text-2xl">Conhecimento que vai com você.</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">O formato ZIM reúne conteúdo para acesso offline. Abra os arquivos baixados usando o aplicativo Kiwix.</p><a href="https://kiwix.org/" target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Conheça o Kiwix <ExternalLink size={14} /></a></div><div className="flex max-w-xl flex-col gap-5 sm:flex-row"><div className="flex flex-1 gap-3"><Database size={20} className="shrink-0 text-primary" /><div><h3 className="text-sm font-semibold">Menos consultas</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">O índice é guardado no seu navegador por até 24 horas. Os arquivos não são armazenados no cache.</p></div></div><div className="flex flex-1 gap-3"><ShieldCheck size={20} className="shrink-0 text-primary" /><div><h3 className="text-sm font-semibold">Fonte transparente</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">Os downloads vêm diretamente do espelho dotsrc.org; este site não mantém cópias dos arquivos.</p></div></div></div></div></section>
      </main>
      <footer className="border-t border-border bg-card"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-5 py-6 text-xs text-muted-foreground sm:flex-row lg:px-8"><span>Gutenberg Archive · Um catálogo independente</span><span>Dados: <a href="https://mirrors.dotsrc.org/kiwix/zim/gutenberg/" className="underline hover:text-primary">dotsrc.org</a> · Não afiliado ao Project Gutenberg</span></div></footer>
    </div>
  )
}
