import { describe, expect, it } from 'vitest'
import { injectRecipeMetadata } from './shareMetadata'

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

  it('rejects app HTML without a head title', () => {
    expect(() => injectRecipeMetadata('<html></html>', 'Scones', 'https://commeat.vercel.app/recipe/scones'))
      .toThrow('App HTML is missing its title or head element.')
  })
})
