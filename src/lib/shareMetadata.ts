export function extractRecipeImage(markdown: string, markdownUrl: string): string | null {
  const match = markdown.match(
    /!\[[^\]]*\]\((?:<([^>]+)>|([^\s)]+))[^)]*\)|<img\b[^>]*\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)')[^>]*>/i,
  )
  const source = match?.slice(1).find((candidate) => candidate !== undefined)
  if (!source || /^data:/i.test(source)) return null

  try {
    const imageUrl = new URL(source, markdownUrl)
    return imageUrl.protocol === 'http:' || imageUrl.protocol === 'https:' ? imageUrl.toString() : null
  } catch {
    return null
  }
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case '&': return '&amp;'
      case '<': return '&lt;'
      case '>': return '&gt;'
      case '"': return '&quot;'
      case "'": return '&#39;'
      default: return character
    }
  })
}

function upsertMeta(html: string, key: string, content: string): string {
  const tag = `<meta property="${key}" content="${escapeHtml(content)}" />`
  const pattern = new RegExp(`<meta\\b(?=[^>]*\\bproperty=["']${key}["'])[^>]*>`, 'i')

  if (pattern.test(html)) return html.replace(pattern, tag)
  return html.replace(/<\/head>/i, `    ${tag}\n  </head>`)
}

export function injectRecipeMetadata(html: string, title: string, url: string, imageUrl: string | null): string {
  if (!/<title\b[^>]*>[\s\S]*?<\/title>/i.test(html) || !/<\/head>/i.test(html)) {
    throw new Error('App HTML is missing its title or head element.')
  }

  let result = html.replace(/<title\b[^>]*>[\s\S]*?<\/title>/i, `<title>${escapeHtml(`${title} | Commeat`)}</title>`)
  for (const [key, content] of [
    ['og:type', 'article'],
    ['og:title', `${title} | Commeat`],
    ['og:description', `A recipe from Commeat: ${title}`],
    ['og:url', url],
  ]) {
    result = upsertMeta(result, key, content)
  }
  if (imageUrl) result = upsertMeta(result, 'og:image', imageUrl)
  return result
}
