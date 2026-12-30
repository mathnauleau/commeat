import { describe, expect, it } from 'vitest'
import { extractRecipeImage } from './shareMetadata'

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
