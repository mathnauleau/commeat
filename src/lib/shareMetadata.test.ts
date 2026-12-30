import { describe, expect, it } from 'vitest'
import { extractRecipeImage, injectRecipeMetadata } from './shareMetadata'

describe('injectRecipeMetadata', () => {
  it('updates the app shell with escaped recipe-specific metadata', () => {
    const html = `
      <head>
        <title>Commeat</title>
        <meta property="og:title" content="Commeat" />
      </head>
    `

    const result = injectRecipeMetadata(html, 'Mum\'s <Tomato> Sauce', 'https://commeat.vercel.app/recipe/mums-tomato-sauce')

    expect(result).toContain('<title>Mum&#39;s &lt;Tomato&gt; Sauce | Commeat</title>')
    expect(result).toContain('property="og:title" content="Mum&#39;s &lt;Tomato&gt; Sauce | Commeat"')
    expect(result).toContain('property="og:url" content="https://commeat.vercel.app/recipe/mums-tomato-sauce"')
    expect(result.match(/property="og:title"/g)).toHaveLength(1)
    expect(result).not.toContain('twitter:')
  })

  it('uses the recipe image as the Open Graph image', () => {
    const result = injectRecipeMetadata(
      '<head><title>Commeat</title><meta property="og:image" content="/apple-touch-icon.png" /></head>',
      'Tomato Soup',
      'https://commeat.vercel.app/recipe/tomato-soup',
      'https://images.example.com/tomato.jpg?width=900&quality=80',
    )

    expect(result).toContain('property="og:image" content="https://images.example.com/tomato.jpg?width=900&amp;quality=80"')
  })

  it('rejects app HTML without a head title', () => {
    expect(() => injectRecipeMetadata('<html></html>', 'Scones', 'https://commeat.vercel.app/recipe/scones'))
      .toThrow('App HTML is missing its title or head element.')
  })
})

describe('extractRecipeImage', () => {
  it('resolves relative recipe images against the public recipe file', () => {
    expect(
      extractRecipeImage(
        '![Tomato Soup](images/tomato.jpg)',
        'https://raw.githubusercontent.com/cook/recipes/main/recipes/tomato-soup.md',
      ),
    ).toBe('https://raw.githubusercontent.com/cook/recipes/main/recipes/images/tomato.jpg')
  })

  it('ignores embedded data images', () => {
    expect(extractRecipeImage('<img src="data:image/png;base64,abc" />', 'https://example.com/recipe.md')).toBeNull()
  })
})
