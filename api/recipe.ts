import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { extractRecipeImage, injectRecipeMetadata } from '../src/lib/shareMetadata.ts'

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

interface ShelfConfig {
  repoOwner: string
  repoName: string
}

function isShelfConfig(value: unknown): value is ShelfConfig {
  if (typeof value !== 'object' || value === null) return false
  return 'repoOwner' in value && typeof value.repoOwner === 'string'
    && 'repoName' in value && typeof value.repoName === 'string'
}

async function loadShelfConfig(): Promise<ShelfConfig> {
  const configPath = resolve(process.cwd(), 'src/shelf.json')
  const parsed: unknown = JSON.parse(await readFile(configPath, 'utf8'))
  if (!isShelfConfig(parsed)) throw new Error('Recipe repository configuration is invalid.')
  return parsed
}

export async function GET(request: Request): Promise<Response> {
  try {
    const requestUrl = new URL(request.url)
    const slug = requestUrl.searchParams.get('slug')

    if (!slug || !SLUG_PATTERN.test(slug)) {
      return new Response('A valid recipe slug is required.', { status: 400 })
    }

    const shelfConfig = await loadShelfConfig()
    const recipeUrl = `https://raw.githubusercontent.com/${shelfConfig.repoOwner}/${shelfConfig.repoName}/main/recipes/${slug}.md`
    const [recipeResponse, appResponse] = await Promise.all([
      fetch(recipeUrl),
      fetch(new URL('/', requestUrl)),
    ])

    if (!recipeResponse.ok) {
      return new Response('Recipe not found.', { status: recipeResponse.status === 404 ? 404 : 502 })
    }
    if (!appResponse.ok) {
      return new Response('Could not load the app page for this recipe.', { status: 502 })
    }

    const markdown = await recipeResponse.text()
    const title = markdown.match(/^#\s+(.+)/m)?.[1]?.trim() ?? ''
    if (!title) {
      return new Response('The recipe does not contain a title.', { status: 502 })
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
    return new Response('Could not create recipe share metadata.', { status: 502 })
  }
}
