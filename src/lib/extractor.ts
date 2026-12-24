import Anthropic from '@anthropic-ai/sdk'

const SYSTEM_PROMPT = `Extract this recipe and return it as clean Markdown only.
Use this structure:

# [Recipe title]

**Origin:** [where it came from]
**Tags:** [2–4 short category tags, comma-separated, e.g. Italian, Pasta, Vegetarian]
**Prep time:** [time] · **Cook time:** [time] · **Serves:** [number]

## Ingredients
- [ingredient]

## Steps
1. [step]

## Notes
[any notes]

Return only the Markdown. No preamble, no explanation, no code fences.`

const MODEL = 'claude-sonnet-5-6'

/** The key belongs to the person using the app and never leaves their browser except to reach Anthropic */
function getClient(apiKey: string): Anthropic {
  return new Anthropic({ apiKey, dangerouslyAllowBrowser: true })
}

/** What went wrong, in words the reader can act on */
function toReadableError(err: unknown): Error {
  if (err instanceof Anthropic.AuthenticationError) {
    return new Error('Claude did not accept this API key. Check it in Settings and try again.')
  }
  if (err instanceof Anthropic.PermissionDeniedError) {
    return new Error('This API key is not allowed to do that. Check its permissions in the Claude Console.')
  }
  if (err instanceof Anthropic.RateLimitError) {
    return new Error('Claude is getting too many requests from this key. Wait a minute and try again.')
  }
  if (err instanceof Anthropic.APIConnectionError) {
    return new Error('Could not reach Claude. Check your connection and try again.')
  }
  if (err instanceof Anthropic.APIError) {
    const detail = (err.error as { error?: { message?: string } } | undefined)?.error?.message
    return new Error(detail ? `Claude could not do that: ${detail}` : 'Claude had a problem. Please try again.')
  }
  return err instanceof Error ? err : new Error('Something went wrong. Please try again.')
}

/** Asks for the model list, which costs nothing, to see whether the key works */
export async function validateApiKey(apiKey: string): Promise<void> {
  try {
    await getClient(apiKey).models.list({ limit: 1 })
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) {
      throw new Error('Claude did not accept this key. Check that you copied all of it.', { cause: err })
    }
    throw toReadableError(err)
  }
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i])
  return btoa(binary)
}

async function callClaude(content: Anthropic.MessageParam['content'], apiKey: string): Promise<string> {
  let msg: Anthropic.Message
  try {
    msg = await getClient(apiKey).messages.create({
      model: MODEL,
      max_tokens: 16000, // thinking counts towards this too
      output_config: { effort: 'low' },
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content }],
    })
  } catch (err) {
    throw toReadableError(err)
  }

  if (msg.stop_reason === 'refusal') throw new Error('Claude declined to read this one. Try entering it manually.')
  if (msg.stop_reason === 'max_tokens') throw new Error('This recipe is too long to import in one go. Try pasting part of it.')

  // Thinking blocks can come first, so pick out the text
  const text = msg.content.map((block) => (block.type === 'text' ? block.text : '')).join('').trim()
  if (!text) throw new Error('Claude found no recipe here. Try pasting the text instead.')
  return text
}

async function fetchPageText(url: string): Promise<string> {
  const proxy = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`
  const res = await fetch(proxy, { signal: AbortSignal.timeout(12000) })
  if (!res.ok) return ''
  const html = await res.text()
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc.querySelectorAll('script,style,noscript,nav,footer,header,aside').forEach((el) => el.remove())
  return (doc.body?.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 8000)
}

export async function extractFromUrl(url: string, apiKey: string): Promise<string> {
  let pageText = ''
  try {
    pageText = await fetchPageText(url)
  } catch {
    // Blocked, offline or timed out: handled below, like a page with no text
  }

  // Given only the address, Claude would make a recipe up
  if (!pageText) {
    throw new Error('Could not open this page. Copy the recipe from it and paste the text here instead.')
  }

  return callClaude(`URL: ${url}\n\nPage content:\n${pageText}`, apiKey)
}

export async function extractFromText(text: string, apiKey: string): Promise<string> {
  return callClaude(text, apiKey)
}

export async function extractFromImage(file: File, apiKey: string): Promise<string> {
  const data = arrayBufferToBase64(await file.arrayBuffer())
  const mediaType = file.type as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp'

  return callClaude([
    { type: 'image', source: { type: 'base64', media_type: mediaType, data } },
    { type: 'text', text: 'Extract the recipe from this image.' },
  ], apiKey)
}
