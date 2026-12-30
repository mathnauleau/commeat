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
  it('updates browser and social metadata with escaped recipe details', () => {
    const html = [
      '<title>Commeat</title>',
      '<meta property="og:title" content="Commeat" />',
      '<meta property="og:description" content="Your recipes, committed." />',
      '<meta property="og:url" content="https://commeat.vercel.app/" />',
      '<meta property="og:image" content="https://commeat.vercel.app/apple-touch-icon.png" />',
    ].join('')

    const result = injectRecipeMetadata(
      html,
      'Tomato & <Basil>',
      'https://commeat.vercel.app/recipe/tomato-basil',
      'https://example.com/tomato.jpg',
    )

    expect(result).toContain('<title>Tomato &amp; &lt;Basil&gt; | Commeat</title>')
    expect(result).toContain('property="og:title" content="Tomato &amp; &lt;Basil&gt; | Commeat"')
    expect(result).toContain('property="og:description" content="A recipe from Commeat: Tomato &amp; &lt;Basil&gt;"')
    expect(result).toContain('property="og:url" content="https://commeat.vercel.app/recipe/tomato-basil"')
    expect(result).toContain('property="og:image" content="https://example.com/tomato.jpg"')
  })
})
