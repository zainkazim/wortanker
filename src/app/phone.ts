/** True on an iPhone or iPad that shows the app inside a browser, not from the Home Screen. */
export const needsHomeScreen = (): boolean =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) && !window.matchMedia('(display-mode: standalone)').matches && (navigator as { standalone?: boolean }).standalone !== true

/** Asks the browser not to clear our storage when space runs low. */
export const keepStorage = async (): Promise<void> => { await navigator.storage?.persist?.().catch(() => false) }

/** On a phone the share sheet can save to Files or send to another device. Elsewhere the file downloads. */
export async function saveFile(name: string, text: string): Promise<'saved' | 'cancelled'> {
  if (/iPhone|iPad|iPod|Android/.test(navigator.userAgent) && navigator.canShare) {
    for (const file of [new File([text], name, { type: 'application/json' }), new File([text], `${name}.txt`, { type: 'text/plain' })]) {
      if (!navigator.canShare({ files: [file] })) continue
      try { await navigator.share({ files: [file] }); return 'saved' }
      catch (e) { if ((e as Error).name === 'AbortError') return 'cancelled'; break }
    }
  }
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
  return 'saved'
}
