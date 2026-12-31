/** True on an iPhone or iPad that shows the app inside a browser, not from the Home Screen. */
export const needsHomeScreen = (): boolean =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) && !window.matchMedia('(display-mode: standalone)').matches && (navigator as { standalone?: boolean }).standalone !== true

/** Asks the browser not to clear our storage when space runs low. */
export const keepStorage = async (): Promise<void> => { await navigator.storage?.persist?.().catch(() => false) }

/** Opens the share sheet with text. Without one, saves a text file. */
export async function shareText(text: string): Promise<'shared' | 'saved' | 'cancelled'> {
  if (navigator.share) {
    try { await navigator.share({ text }); return 'shared' }
    catch (e) { if ((e as Error).name === 'AbortError') return 'cancelled' }
  }
  download('wortanker-reports.txt', text, 'text/plain')
  return 'saved'
}
function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

/** On a phone the share sheet can save to Files or send to another device. Elsewhere the file downloads. */
export async function saveFile(name: string, text: string): Promise<'saved' | 'cancelled'> {
  if (/iPhone|iPad|iPod|Android/.test(navigator.userAgent) && navigator.canShare) {
    const plain = (n: string) => new File([text], n, { type: 'text/plain' })
    for (const file of name.endsWith('.txt') ? [plain(name)] : [new File([text], name, { type: 'application/json' }), plain(`${name}.txt`)]) {
      if (!navigator.canShare({ files: [file] })) continue
      try { await navigator.share({ files: [file] }); return 'saved' }
      catch (e) { if ((e as Error).name === 'AbortError') return 'cancelled'; break }
    }
  }
  download(name, text, name.endsWith('.txt') ? 'text/plain' : 'application/json')
  return 'saved'
}
