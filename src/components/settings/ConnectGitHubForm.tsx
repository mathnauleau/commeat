import { useState } from 'react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { useGitHub } from '../../hooks/useGitHub'
import GitHubIcon from '../../assets/icons/github.svg?react'

interface ConnectGitHubFormProps {
  /** Called once the account and its cookbook repo are both ready */
  onConnected?: () => void
}

export function ConnectGitHubForm({ onConnected }: ConnectGitHubFormProps) {
  const { connect } = useGitHub()
  const [token, setToken] = useState('')
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleConnect() {
    const trimmed = token.trim()
    if (!trimmed) return
    setConnecting(true)
    setError(null)
    try {
      await connect(trimmed)
      onConnected?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection failed. Check your token and try again.')
    } finally {
      setConnecting(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <p style={{ fontSize: 'var(--t-body)', color: 'var(--text-secondary)', lineHeight: 'var(--lh-body)', margin: 0 }}>
        Connect a GitHub account to sync your recipes as Markdown files in a public repo.
        Your recipes live in your account — Commeat just commits them.
      </p>

      <div className="flex flex-col gap-3">
        <Input
          label="GitHub Personal Access Token"
          type="password"
          placeholder="ghp_…"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleConnect() }}
          error={error ?? undefined}
          autoComplete="off"
        />
        <p className="hint">
          Needs <code style={{ fontFamily: 'var(--font-mono)', background: 'var(--bg-surface)', padding: '1px 5px', borderRadius: 'var(--r-sm)' }}>repo</code> scope.
          GitHub → Settings → Developer settings → Personal access tokens.
        </p>
      </div>

      <Button
        variant="primary"
        onClick={handleConnect}
        disabled={!token.trim() || connecting}
      >
        <GitHubIcon />
        {connecting ? 'Connecting…' : 'Connect GitHub'}
      </Button>
    </div>
  )
}
