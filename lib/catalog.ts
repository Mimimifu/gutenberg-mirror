export type CatalogFile = { name: string; language: string; collection: string; version: string; size: string; modified: string; url: string }
export type Catalog = { files: CatalogFile[]; fetchedAt: string }
const TTL = 24 * 60 * 60 * 1000

function openCache(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('gutenberg-catalog', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('catalog')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}
async function readCache(): Promise<Catalog | undefined> {
  const db = await openCache()
  return new Promise((resolve, reject) => {
    const request = db.transaction('catalog').objectStore('catalog').get('index')
    request.onsuccess = () => { db.close(); resolve(request.result) }
    request.onerror = () => { db.close(); reject(request.error) }
  })
}
async function writeCache(data: Catalog) {
  const db = await openCache()
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction('catalog', 'readwrite')
    transaction.objectStore('catalog').put(data, 'index')
    transaction.oncomplete = () => { db.close(); resolve() }
    transaction.onerror = () => { db.close(); reject(transaction.error) }
  })
}
export async function fetchCatalog(force = false): Promise<Catalog> {
  let cached: Catalog | undefined
  try { cached = await readCache() } catch { /* IndexedDB can be disabled by the browser. */ }
  if (!force && cached && Date.now() - Date.parse(cached.fetchedAt) < TTL) return cached
  try {
    const response = await fetch('/api/catalog')
    if (!response.ok) throw new Error('Catálogo indisponível')
    const data: Catalog = await response.json()
    try { await writeCache(data) } catch { /* Continue without a persistent browser cache. */ }
    return data
  } catch (error) {
    if (cached && !force) return cached
    throw error
  }
}

const languageNames = new Intl.DisplayNames(['pt-BR'], { type: 'language' })
export function languageName(code: string) {
  if (code === 'mul') return 'Multilíngue'
  const name = languageNames.of(code) || code
  return name.charAt(0).toLocaleUpperCase('pt-BR') + name.slice(1)
}
