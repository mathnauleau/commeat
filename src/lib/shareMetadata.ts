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
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function setOpenGraphProperty(html: string, property: string, content: string): string {
  const tagPattern = new RegExp(`<meta\\b(?=[^>]*\\bproperty=["']${property}["'])[^>]*>`, 'i')
  const escapedContent = escapeHtml(content)
  return html.replace(tagPattern, (tag) => {
    const contentPattern = /\bcontent=(["']).*?\1/i
    if (contentPattern.test(tag)) {
      return tag.replace(contentPattern, `content="${escapedContent}"`)
    }

    return tag.replace(/\/?>$/, ` content="${escapedContent}" />`)
  })
}

export function injectRecipeMetadata(
  html: string,
  title: string,
  pageUrl: string,
  imageUrl: string | null,
): string {
  const pageTitle = `${title} | Commeat`
  let updatedHtml = html.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtml(pageTitle)}</title>`,
  )

  updatedHtml = setOpenGraphProperty(updatedHtml, 'og:title', pageTitle)
  updatedHtml = setOpenGraphProperty(updatedHtml, 'og:description', `A recipe from Commeat: ${title}`)
  updatedHtml = setOpenGraphProperty(updatedHtml, 'og:url', pageUrl)
  if (imageUrl) updatedHtml = setOpenGraphProperty(updatedHtml, 'og:image', imageUrl)

  return updatedHtml
}
