import { afterEach, describe, expect, it, vi } from 'vitest'
import { extractFromUrl } from './extractor'

afterEach(() => vi.unstubAllGlobals())

describe('extractFromUrl', () => {
  it.each([
    ['the page answers with an error', () => Promise.resolve(new Response('', { status: 500 }))],
    ['the page cannot be reached', () => Promise.reject(new TypeError('Failed to fetch'))],
  ])('stops without asking Claude when %s', async (_, respond) => {
    const fetchMock = vi.fn(respond)
    vi.stubGlobal('fetch', fetchMock)

    await expect(extractFromUrl('https://example.com/scones', 'key')).rejects.toThrow('Could not open this page')
    expect(fetchMock).toHaveBeenCalledTimes(1) // the page only, never the API
  })
})
