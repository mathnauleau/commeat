import { afterEach, describe, expect, it, vi } from 'vitest'
import recipeHandler from '../../api/recipe'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('recipe metadata handler', () => {
  it('rejects invalid slugs without fetching', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const response = await recipeHandler.fetch(new Request('https://commeat.vercel.app/api/recipe?slug=../settings'))

    expect(response.status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('serves recipe metadata with the app page', async () => {
    const appHtml = [
      '<title>Commeat</title>',
      '<meta property="og:title" content="Commeat" />',
      '<meta property="og:description" content="Your recipes, committed." />',
      '<meta property="og:url" content="https://commeat.vercel.app/" />',
      '<meta property="og:image" content="https://commeat.vercel.app/apple-touch-icon.png" />',
    ].join('')
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = input instanceof Request ? input.url : input.toString()
      if (url.startsWith('https://raw.githubusercontent.com/')) {
        return new Response('# Tomato Soup\n\n![Soup](images/soup.jpg)')
      }
      return new Response(appHtml)
    })
    vi.stubGlobal('fetch', fetchMock)

    const response = await recipeHandler.fetch(
      new Request('https://commeat.vercel.app/api/recipe?slug=tomato-soup'),
    )
    const html = await response.text()

    expect(response.status).toBe(200)
    expect(html).toContain('<title>Tomato Soup | Commeat</title>')
    expect(html).toContain('property="og:image" content="https://raw.githubusercontent.com/mathnauleau/commeat-recipes/main/recipes/images/soup.jpg"')
  })
})
