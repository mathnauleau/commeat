import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'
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

function respond(response: ServerResponse, status: number, contentType: string, body: string): void {
  response.writeHead(status, { 'Content-Type': contentType })
  response.end(body)
}

export default async function handler(request: IncomingMessage, response: ServerResponse): Promise<void> {
  try {
    const requestUrl = new URL(request.url ?? '/', `https://${request.headers.host ?? 'localhost'}`)
    const slug = requestUrl.searchParams.get('slug')
    if (!slug || !SLUG_PATTERN.test(slug)) {
      respond(response, 400, 'text/plain; charset=utf-8', 'A valid recipe slug is required.')
      return
    }

    const shelfConfig = await loadShelfConfig()
    const recipeUrl = `https://raw.githubusercontent.com/${shelfConfig.repoOwner}/${shelfConfig.repoName}/main/recipes/${slug}.md`
    const [recipeResponse, appResponse] = await Promise.all([
      fetch(recipeUrl),
      fetch(new URL('/', requestUrl)),
    ])
    if (!recipeResponse.ok) {
      respond(response, recipeResponse.status === 404 ? 404 : 502, 'text/plain; charset=utf-8', 'Recipe not found.')
      return
    }
    if (!appResponse.ok) {
      respond(response, 502, 'text/plain; charset=utf-8', 'Could not load the app page for this recipe.')
      return
    }

    const markdown = await recipeResponse.text()
    const title = markdown.match(/^#\s+(.+)/m)?.[1]?.trim() ?? ''
    if (!title) {
      respond(response, 502, 'text/plain; charset=utf-8', 'The recipe does not contain a title.')
      return
    }

    const html = injectRecipeMetadata(
      await appResponse.text(),
      title,
      new URL(`/recipe/${slug}`, requestUrl).toString(),
      extractRecipeImage(markdown, recipeUrl),
    )
    response.writeHead(200, {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      'Content-Type': 'text/html; charset=utf-8',
    })
    response.end(html)
  } catch (error) {
    console.error('Could not create recipe share metadata.', error)
    if (!response.headersSent) {
      respond(response, 502, 'text/plain; charset=utf-8', 'Could not create recipe share metadata.')
    } else {
      response.end()
    }
  }
}
