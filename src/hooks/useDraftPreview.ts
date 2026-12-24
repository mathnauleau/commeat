import { useEffect, useState } from 'react'

/** An unsaved draft ready to render: the text straight away, its repo images once they are found */
export function useDraftPreview(
  draft: string,
  path: string,
  active: boolean,
  resolveImages: (markdown: string, fromPath: string) => Promise<string>,
): string {
  const [resolved, setResolved] = useState({ draft: '', markdown: '' })

  useEffect(() => {
    if (!active) return
    let cancelled = false
    resolveImages(draft, path).then((markdown) => {
      if (!cancelled) setResolved({ draft, markdown })
    })
    return () => { cancelled = true }
  }, [draft, path, active]) // eslint-disable-line react-hooks/exhaustive-deps

  return resolved.draft === draft ? resolved.markdown : draft
}
