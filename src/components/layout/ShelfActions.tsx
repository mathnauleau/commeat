import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Dialog } from '../ui/Dialog'
import { IconButton } from '../ui/IconButton'
import { ConnectGitHubForm } from '../settings/ConnectGitHubForm'
import PlusIcon from '../../assets/icons/plus.svg?react'
import SettingsIcon from '../../assets/icons/settings.svg?react'

interface ShelfActionsProps {
  signedIn: boolean
  onAdd: () => void
}

/** Settings in the header, and the add button floating over the shelf. Signed out, adding asks for a token first */
export function ShelfActions({ signedIn, onAdd }: ShelfActionsProps) {
  const [connecting, setConnecting] = useState(false)

  return (
    <>
      <Link to="/settings" aria-label="Settings" className="btn btn-secondary btn-icon no-underline">
        <SettingsIcon width={22} height={22} />
      </Link>
      <IconButton
        label={signedIn ? 'Commit a recipe' : 'Suggest a recipe'}
        variant="default"
        className="fab"
        onClick={signedIn ? onAdd : () => setConnecting(true)}
      >
        <PlusIcon />
      </IconButton>
      {/* Not tied to signedIn: the token is stored before the repo is ready, and a failure there must still show */}
      <Dialog open={connecting} onClose={() => setConnecting(false)} title="Suggest a recipe">
        <ConnectGitHubForm onConnected={() => setConnecting(false)} />
      </Dialog>
    </>
  )
}
