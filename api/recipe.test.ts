import { afterEach, describe, expect, it, vi } from 'vitest'
import recipeHandler from './recipe'

afterEach(() => vi.unstubAllGlobals())

describe('recipe share handler', () => {
  it('returns the app shell with the recipe title in its metadata', async () => {
    const fetchMock = vi.fn<typeof fetch>()
    fetchMock
      .mockResolvedValueOnce(new Response('# Tomato Soup\n<img src="https://images.example.com/tomato.jpg" />'))
      .mockResolvedValueOnce(new Response('<html><head><title>Commeat</title></head><body></body></html>'))
    vi.stubGlobal('fetch', fetchMock)

    const response = await recipeHandler.fetch(
      new Request('https://commeat.vercel.app/api/recipe?slug=tomato-soup'),
    )

    expect(response.status).toBe(200)
    const html = await response.text()
    expect(html).toContain('<title>Tomato Soup | Commeat</title>')
    expect(html).toContain('property="og:image" content="https://images.example.com/tomato.jpg"')
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      new URL('https://commeat.vercel.app/'),
    )
  })

  it('rejects invalid slugs without making network requests', async () => {
    const fetchMock = vi.fn<typeof fetch>()
    vi.stubGlobal('fetch', fetchMock)

    const response = await recipeHandler.fetch(
      new Request('https://commeat.vercel.app/api/recipe?slug=../secrets'),
    )

    expect(response.status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
