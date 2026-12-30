import { describe, expect, it } from 'vitest'
import { extractRecipeImage, injectRecipeMetadata } from './shareMetadata'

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

describe('injectRecipeMetadata', () => {
  it('updates the app shell with recipe-specific title and image metadata', () => {
    const result = injectRecipeMetadata(
      '<head><title>Commeat</title><meta property="og:image" content="/apple-touch-icon.png" /></head>',
      'Tomato Soup',
      'https://commeat.vercel.app/recipe/tomato-soup',
      'https://images.example.com/tomato.jpg?width=900&quality=80',
    )

    expect(result).toContain('<title>Tomato Soup | Commeat</title>')
    expect(result).toContain('property="og:title" content="Tomato Soup | Commeat"')
    expect(result).toContain('property="og:image" content="https://images.example.com/tomato.jpg?width=900&amp;quality=80"')
  })
})
