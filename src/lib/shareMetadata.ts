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

function upsertMeta(html: string, attribute: 'name' | 'property', key: string, content: string): string {
  const tag = `<meta ${attribute}="${key}" content="${escapeHtml(content)}" />`
  const pattern = new RegExp(`<meta\\b(?=[^>]*\\b${attribute}=["']${key}["'])[^>]*>`, 'i')

  if (pattern.test(html)) return html.replace(pattern, tag)
  return html.replace(/<\/head>/i, `    ${tag}\n  </head>`)
}

export function injectRecipeMetadata(html: string, title: string, url: string): string {
  if (!/<title\b[^>]*>[\s\S]*?<\/title>/i.test(html) || !/<\/head>/i.test(html)) {
    throw new Error('App HTML is missing its title or head element.')
  }

  const escapedTitle = escapeHtml(`${title} | Commeat`)
  let result = html.replace(/<title\b[^>]*>[\s\S]*?<\/title>/i, `<title>${escapedTitle}</title>`)

  for (const [attribute, key, content] of [
    ['property', 'og:type', 'article'],
    ['property', 'og:title', `${title} | Commeat`],
    ['property', 'og:description', `A recipe from Commeat: ${title}`],
    ['property', 'og:url', url],
  ] as const) {
    result = upsertMeta(result, attribute, key, content)
  }

  return result
}
