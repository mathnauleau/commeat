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
