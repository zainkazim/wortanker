import { expect, it } from 'vitest'
import { loadCorpus } from '../../src/content/repository.ts'

const FILES: Record<string, unknown> = {
  '/content/current.json': { corpusVersion: 'v' },
  '/content/v/manifest.json': { batches: [{ id: 1, file: 'words.json' }, { id: 2, file: 'words.json' }] },
  '/content/v/words.json': [{ id: 'a' }, { id: 'b' }],
}

it('downloads a shared word file once, and asks again when a connection breaks', async () => {
  const asked: string[] = []
  const fetcher = (async (path: string) => {
    asked.push(path)
    if (path.endsWith('words.json') && asked.filter((p) => p === path).length === 1) throw new TypeError('connection lost')
    return new Response(JSON.stringify(FILES[path]))
  }) as typeof fetch
  expect([...(await loadCorpus('/', fetcher)).entries.keys()]).toEqual(['a', 'b'])
  expect(asked.filter((p) => p.endsWith('words.json'))).toHaveLength(2)
})
