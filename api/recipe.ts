import shelfConfig from '../src/shelf.json' with { type: 'json' }
import { extractRecipeImage, injectRecipeMetadata } from '../src/lib/shareMetadata'

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export default {
  async fetch(request: Request): Promise<Response> {
    const requestUrl = new URL(request.url)
    const slug = requestUrl.searchParams.get('slug')
    if (!slug || !SLUG_PATTERN.test(slug)) {
      return new Response('A valid recipe slug is required.', {
        status: 400,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      })
    }

    try {
      const recipeUrl = `https://raw.githubusercontent.com/${shelfConfig.repoOwner}/${shelfConfig.repoName}/main/recipes/${slug}.md`
      const [recipeResponse, appResponse] = await Promise.all([
        fetch(recipeUrl),
        fetch(new URL('/', requestUrl)),
      ])
      if (!recipeResponse.ok) {
        return new Response('Recipe not found.', {
          status: recipeResponse.status === 404 ? 404 : 502,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        })
      }
      if (!appResponse.ok) {
        return new Response('Could not load the app page for this recipe.', {
          status: 502,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        })
      }

      const markdown = await recipeResponse.text()
      const title = markdown.match(/^#\s+(.+)/m)?.[1]?.trim()
      if (!title) {
        return new Response('The recipe does not contain a title.', {
          status: 502,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        })
      }

      const html = injectRecipeMetadata(
        await appResponse.text(),
        title,
        new URL(`/recipe/${slug}`, requestUrl).toString(),
        extractRecipeImage(markdown, recipeUrl),
      )
      return new Response(html, {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
          'Content-Type': 'text/html; charset=utf-8',
        },
      })
    } catch (error) {
      console.error('Could not create recipe share metadata.', error)
      return new Response('Could not create recipe share metadata.', {
        status: 502,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      })
    }
  },
}
