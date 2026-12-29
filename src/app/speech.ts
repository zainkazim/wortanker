import { useCallback, useEffect, useState } from 'react'

const germanVoice = () => {
  const all = globalThis.speechSynthesis?.getVoices().filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith('de')) ?? []
  return all.find((v) => v.lang === 'de-DE' && v.localService) ?? all.find((v) => v.localService) ?? all[0] ?? null
}

/** Browser speech, played only on request. `available` is false when the device has no German voice. */
export function useSpeech() {
  const [voice, setVoice] = useState(germanVoice)
  useEffect(() => {
    const synth = globalThis.speechSynthesis
    if (!synth) return
    const update = () => setVoice(germanVoice())
    synth.addEventListener('voiceschanged', update)
    update()
    return () => { synth.removeEventListener('voiceschanged', update); synth.cancel() }
  }, [])
  const speak = useCallback((text: string) => {
    if (!voice) return
    const u = new SpeechSynthesisUtterance(text)
    u.voice = voice
    u.lang = voice.lang
    u.rate = 0.9
    speechSynthesis.cancel()
    speechSynthesis.speak(u)
  }, [voice])
  return { available: voice !== null, speak }
}
