import { createServer, request as httpRequest, type Server } from 'node:http'
import { afterEach, describe, expect, it, vi } from 'vitest'
import handler from '../../api/recipe.ts'

afterEach(() => vi.unstubAllGlobals())

function listen(server: Server): Promise<void> {
  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
}

function close(server: Server): Promise<void> {
  return new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve())
  })
}

function get(server: Server, path: string): Promise<{ status: number; body: string }> {
  const address = server.address()
  if (!address || typeof address === 'string') return Promise.reject(new Error('Server is not listening.'))

  return new Promise((resolve, reject) => {
    const request = httpRequest({
      hostname: '127.0.0.1',
      port: address.port,
      path,
      headers: { host: 'commeat.vercel.app' },
    }, (response) => {
      let body = ''
      response.setEncoding('utf8')
      response.on('data', (chunk: string) => { body += chunk })
      response.on('end', () => resolve({ status: response.statusCode ?? 0, body }))
    })
    request.on('error', reject)
    request.end()
  })
}

describe('recipe share handler', () => {
  it('returns the app shell with recipe-specific title and image metadata', async () => {
    const fetchMock = vi.fn<typeof fetch>()
    fetchMock
      .mockResolvedValueOnce(new Response('# Tomato Soup\n<img src="https://images.example.com/tomato.jpg" />'))
      .mockResolvedValueOnce(new Response('<html><head><title>Commeat</title></head><body></body></html>'))
    vi.stubGlobal('fetch', fetchMock)
    const server = createServer((request, response) => { void handler(request, response) })
    await listen(server)

    try {
      const result = await get(server, '/api/recipe?slug=tomato-soup')
      expect(result.status).toBe(200)
      expect(result.body).toContain('<title>Tomato Soup | Commeat</title>')
      expect(result.body).toContain('property="og:image" content="https://images.example.com/tomato.jpg"')
    } finally {
      await close(server)
    }
  })

  it('rejects invalid slugs without making network requests', async () => {
    const fetchMock = vi.fn<typeof fetch>()
    vi.stubGlobal('fetch', fetchMock)
    const server = createServer((request, response) => { void handler(request, response) })
    await listen(server)

    try {
      const result = await get(server, '/api/recipe?slug=..%2Fsecrets')
      expect(result.status).toBe(400)
      expect(fetchMock).not.toHaveBeenCalled()
    } finally {
      await close(server)
    }
  })
})
