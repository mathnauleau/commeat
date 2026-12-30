import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Shell } from '../components/layout/Shell'
import { BackLink } from '../components/layout/BackLink'
import { Header } from '../components/layout/Header'
import { CommitBar } from '../components/recipes/CommitBar'
import { ReadProblemNotice } from '../components/recipes/ReadProblemNotice'
import { AlwaysOnToggle } from '../components/recipes/AlwaysOnToggle'
import { FullscreenButton } from '../components/recipes/FullscreenButton'
import { RecipeEditor } from '../components/recipes/RecipeEditor'
import { RecipeSource } from '../components/recipes/RecipeSource'
import { RecipeView } from '../components/recipes/RecipeView'
import { ViewSwitch } from '../components/recipes/ViewSwitch'
import { IconButton } from '../components/ui/IconButton'
import { Button } from '../components/ui/Button'
import { Dialog } from '../components/ui/Dialog'
import { useDraftPreview } from '../hooks/useDraftPreview'
import { useGitHubFiles } from '../hooks/useGitHubFiles'
import { useGitHubStore } from '../store/github'
import { toReadProblem, type ReadProblem } from '../lib/github'
import { REPO_RAW_URL, REPO_URL } from '../lib/repo'
import { extractHeading } from '../lib/recipeLayout'
import { extractRecipeImage } from '../lib/shareMetadata'
import type { RecipeViewMode } from '../types'
import EditIcon from '../assets/icons/edit.svg?react'
import GitHubIcon from '../assets/icons/github.svg?react'

function recipeSlugFromMarkdown(markdown: string): string {
  const title = markdown.match(/^#\s+(.+)/m)?.[1] ?? 'untitled'
  return title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export function Recipe() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const { fetchFile, saveFile, deleteFile, resolveImages } = useGitHubFiles()
  const { token } = useGitHubStore()

  const originalPath = `recipes/${slug}.md`
  const repoUrl = `${REPO_URL}/tree/main/${originalPath}`

  const [markdown, setMarkdown] = useState('')
  const [renderedMarkdown, setRenderedMarkdown] = useState('')
  const [loadError, setLoadError] = useState<ReadProblem | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [fetching, setFetching] = useState(true)

  const [view, setView] = useState<RecipeViewMode>('preview')
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const draftPreview = useDraftPreview(draft, originalPath, editing && view === 'preview', resolveImages)
  const [confirming, setConfirming] = useState(false)
  const [commitMessage, setCommitMessage] = useState('')
  const [saving, setSaving] = useState(false)

  const [confirmingDelete, setConfirmingDelete] = useState(false)

  useEffect(() => {
    let cancelled = false
    setFetching(true)
    setLoadError(null)
    fetchFile(originalPath)
      .then(async (md) => {
        if (cancelled) return
        setMarkdown(md)
        const resolved = await resolveImages(md, originalPath)
        if (!cancelled) { setRenderedMarkdown(resolved); setFetching(false) }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(toReadProblem(err))
          setFetching(false)
        }
      })
    return () => { cancelled = true }
  }, [originalPath, attempt]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (fetching || loadError) return

    const recipeTitle = extractHeading(markdown).trim()
    if (!recipeTitle) return

    const pageTitle = `${recipeTitle} | Commeat`
    const recipeImage = extractRecipeImage(markdown, `${REPO_RAW_URL}/${originalPath}`)
    const socialMetadata = [
      ['property', 'og:title', pageTitle],
      ['property', 'og:description', `A recipe from Commeat: ${recipeTitle}`],
      ['property', 'og:url', window.location.href],
      ...(recipeImage ? [['property', 'og:image', recipeImage] as const] : []),
    ] as const
    const previousMetadata = socialMetadata.map(([attribute, key]) => {
      const element = document.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
      return { element, content: element?.content }
    })
    const previousTitle = document.title

    document.title = pageTitle
    socialMetadata.forEach(([attribute, key, content]) => {
      const element = document.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
      if (element) element.content = content
    })

    return () => {
      document.title = previousTitle
      previousMetadata.forEach(({ element, content }) => {
        if (element && content !== undefined) element.content = content
      })
    }
  }, [fetching, loadError, markdown, originalPath])

  const enterEdit = useCallback(() => {
    setDraft(markdown)
    setEditing(true)
    setView('markdown')
    setConfirming(false)
    setCommitMessage('')
  }, [markdown])

  const cancelEdit = useCallback(() => {
    setDraft('')
    setEditing(false)
    setView('preview')
    setConfirming(false)
    setCommitMessage('')
  }, [])

  const confirmCommit = useCallback(async () => {
    const message = commitMessage.trim() || 'Commit changes'
    const newSlug = recipeSlugFromMarkdown(draft)
    const newPath = `recipes/${newSlug}.md`
    setSaving(true)
    try {
      await saveFile(newPath, draft, message)
      if (newPath !== originalPath) {
        await deleteFile(originalPath, `Rename recipe to ${newSlug}`)
        navigate(`/recipe/${newSlug}`, { replace: true })
      } else {
        setMarkdown(draft)
        setRenderedMarkdown(await resolveImages(draft, originalPath))
      }
      setEditing(false)
      setView('preview')
      setConfirming(false)
      setCommitMessage('')
      setDraft('')
    } catch {
      // error surfaced globally via useGitHubFiles → setSyncError
    } finally {
      setSaving(false)
    }
  }, [draft, commitMessage, originalPath, saveFile, deleteFile, resolveImages, navigate])

  const confirmDelete = useCallback(async () => {
    try {
      await deleteFile(originalPath, `Delete recipe`)
      navigate('/', { replace: true })
    } catch {
      // error surfaced globally
    }
  }, [originalPath, deleteFile, navigate])

  const crumbs = <BackLink>Recipes</BackLink>

  if (fetching) {
    return (
      <Shell>
        <Header left={crumbs} />
        <main className="max-w-2xl mx-auto px-5 py-24 flex items-center justify-center">
          <p className="t-body" style={{ color: 'var(--text-secondary)' }}>Loading…</p>
        </main>
      </Shell>
    )
  }

  if (loadError) {
    return (
      <Shell>
        <Header left={crumbs} />
        <main className="max-w-2xl mx-auto px-5 py-12">
          <ReadProblemNotice problem={loadError} signedIn={Boolean(token)} onRetry={() => setAttempt((n) => n + 1)} />
        </main>
      </Shell>
    )
  }

  return (
    <Shell>
      <Header
        left={crumbs}
        right={
          editing ? (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={cancelEdit}>Cancel</Button>
              <Button variant="primary" size="sm" onClick={() => setConfirming(true)}>
                Commit changes
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <AlwaysOnToggle />
              <FullscreenButton />
              {token && (
                <IconButton label="Edit recipe" variant="default" onClick={enterEdit}>
                  <EditIcon />
                </IconButton>
              )}
            </div>
          )
        }
      />

      {confirming && (
        <CommitBar
          message={commitMessage}
          onChange={setCommitMessage}
          onConfirm={confirmCommit}
          onCancel={() => { setConfirming(false); setCommitMessage('') }}
        />
      )}

      <Dialog open={confirmingDelete} onClose={() => setConfirmingDelete(false)} title="Delete recipe">
        <p className="t-body" style={{ marginBottom: '1.5rem' }}>
          This recipe will be permanently removed from your cookbook. This cannot be undone.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => setConfirmingDelete(false)}>Keep it</Button>
          <Button variant="destructive" size="sm" onClick={confirmDelete}>Delete recipe</Button>
        </div>
      </Dialog>

      <div className="max-w-6xl mx-auto px-5 sm:px-10 pt-3 flex flex-wrap items-center justify-between gap-2">
        <ViewSwitch value={view} onChange={setView} />
        {!token && (
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary min-h-11 no-underline"
          >
            <GitHubIcon width={18} height={18} className="shrink-0" />
            <span className="hidden sm:inline">Suggest a change</span>
            <span className="sm:hidden">Suggest</span>
          </a>
        )}
      </div>

      {/* Both sides stay mounted, so ticked ingredients and the editor's undo survive a switch */}
      <div hidden={view !== 'preview'}>
        <RecipeView
          markdown={editing ? draftPreview : renderedMarkdown}
          slug={slug}
          fileUrl={repoUrl}
          onDelete={token && !editing ? () => setConfirmingDelete(true) : undefined}
        />
      </div>
      <main hidden={view !== 'markdown'} className="max-w-6xl mx-auto px-5 sm:px-10 pt-5 pb-14">
        {saving && (
          <p className="t-caption" style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>Saving…</p>
        )}
        {editing ? <RecipeEditor value={draft} onChange={setDraft} /> : <RecipeSource markdown={markdown} />}
      </main>
    </Shell>
  )
}
