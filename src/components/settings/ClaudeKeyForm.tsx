import { useState } from 'react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { useClaudeKey } from '../../hooks/useClaudeKey'

const KEYS_URL = 'https://platform.claude.com/settings/keys'

export function ClaudeKeyForm() {
  const { apiKey, saveKey, removeKey } = useClaudeKey()
  const [draft, setDraft] = useState('')
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSave() {
    const trimmed = draft.trim()
    if (!trimmed || checking) return
    setChecking(true)
    setError(null)
    try {
      await saveKey(trimmed)
      setDraft('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not check this key. Please try again.')
    } finally {
      setChecking(false)
    }
  }

  if (apiKey) {
    return (
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-4">
          <div className="flex flex-col gap-1 min-w-0">
            <span className="label">Claude API key</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--t-small)' }}>sk-ant-…{apiKey.slice(-4)}</span>
          </div>
          <span className="hash ml-auto shrink-0">Ready</span>
        </div>
        <p className="hint">Paste a link, some text or a photo when you add a recipe, and Claude writes it up for you to review.</p>
        <div>
          <Button variant="destructive" size="sm" onClick={removeKey}>Remove key</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="t-body" style={{ color: 'var(--text-secondary)' }}>
        Add a Claude API key to import recipes from a link, pasted text or a photo.
        Each import is billed to your own Anthropic account.
      </p>
      <div className="flex flex-col gap-3">
        <Input
          label="Claude API key"
          type="password"
          placeholder="sk-ant-…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSave() }}
          error={error ?? undefined}
          autoComplete="off"
        />
        <p className="hint">
          Create one in the <a href={KEYS_URL} target="_blank" rel="noopener noreferrer">Claude Console ↗</a>.
          It stays in this browser and is only ever sent to Anthropic.
        </p>
      </div>
      <Button variant="primary" onClick={handleSave} disabled={!draft.trim() || checking}>
        {checking ? 'Checking…' : 'Save key'}
      </Button>
    </div>
  )
}
