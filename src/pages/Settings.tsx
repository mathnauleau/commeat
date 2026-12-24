import { Shell } from '../components/layout/Shell'
import { BackLink } from '../components/layout/BackLink'
import { Header } from '../components/layout/Header'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { ClaudeKeyForm } from '../components/settings/ClaudeKeyForm'
import { ConnectGitHubForm } from '../components/settings/ConnectGitHubForm'
import { ThemePicker } from '../components/settings/ThemePicker'
import { useGitHub } from '../hooks/useGitHub'
import { REPO_URL } from '../lib/repo'
import shelfConfig from '../shelf.json'

function ConnectedSection({ username, onDisconnect }: { username: string; onDisconnect: () => void }) {
  const repoUrl = `https://github.com/${username}/commeat-${username}`
  const profileUrl = `https://github.com/${username}`
  const avatarUrl = `https://github.com/${username}.png`

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <img
          src={avatarUrl}
          alt={`${username}'s GitHub avatar`}
          style={{ width: '48px', height: '48px', borderRadius: '50%', border: '1px solid var(--border-default)', background: 'var(--bg-surface)' }}
        />
        <div className="flex flex-col gap-1 min-w-0">
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--t-body)' }}
          >
            @{username}
          </a>
          <a
            href={repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="t-caption"
            style={{ color: 'var(--text-link)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
          >
            commeat-{username} ↗
          </a>
        </div>
        <span className="hash" style={{ marginLeft: 'auto', flexShrink: 0 }}>Connected</span>
      </div>
      <div>
        <Button variant="destructive" size="sm" onClick={onDisconnect}>Disconnect</Button>
      </div>
    </div>
  )
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return <h2 className="t-h3">{children}</h2>
}

function ReadOnlyField({ label, value, href, tag }: { label: string; value: string; href?: string; tag?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="label">{label}</span>
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" style={{ fontSize: 'var(--t-body)', color: 'var(--text-link)' }}>
          {value}
        </a>
      ) : (
        <span className="flex flex-wrap items-center gap-3" style={{ fontSize: 'var(--t-body)', color: 'var(--text-primary)' }}>
          {value}
          {tag && <span className="hash">{tag}</span>}
        </span>
      )}
    </div>
  )
}

export function Settings() {
  const { isConnected, username, disconnect } = useGitHub()

  return (
    <Shell>
      <Header
        left={<BackLink>Shelf</BackLink>}
      />

      <main className="max-w-xl mx-auto px-4 py-10 flex flex-col gap-10" style={{ paddingLeft: '1.5rem', paddingRight: '1.5rem' }}>

        {/* Theme */}
        <section className="flex flex-col gap-4">
          <SectionHeading>Theme</SectionHeading>
          <Card className="p-6">
            <ThemePicker />
          </Card>
        </section>

        {/* GitHub */}
        <section className="flex flex-col gap-4">
          <SectionHeading>GitHub</SectionHeading>
          <Card className="p-6">
            {isConnected && username ? (
              <ConnectedSection username={username} onDisconnect={disconnect} />
            ) : (
              <ConnectGitHubForm />
            )}
          </Card>
          <Card className="p-6">
            <ReadOnlyField
              label="Cookbook repo"
              value={shelfConfig.repoName}
              href={REPO_URL}
            />
          </Card>
        </section>

        {/* Claude — recipe import */}
        <section className="flex flex-col gap-4">
          <SectionHeading>Recipe import</SectionHeading>
          <Card className="p-6">
            <ClaudeKeyForm />
          </Card>
        </section>

        {/* Layout and print — fixed for now */}
        <section className="flex flex-col gap-4">
          <SectionHeading>Layout and print</SectionHeading>
          <Card className="p-6 flex flex-wrap gap-x-12 gap-y-6">
            <ReadOnlyField label="Card layout" value="Portrait" />
            <ReadOnlyField label="Print format" value="A5" tag="Not yet available" />
          </Card>
        </section>

      </main>
    </Shell>
  )
}
