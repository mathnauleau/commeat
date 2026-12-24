import { useId } from 'react'
import type { RecipeViewMode } from '../../types'

const MODES: { mode: RecipeViewMode; label: string }[] = [
  { mode: 'preview', label: 'Preview' },
  { mode: 'markdown', label: 'Markdown' },
]

interface ViewSwitchProps {
  value: RecipeViewMode
  onChange: (mode: RecipeViewMode) => void
}

/** The finished recipe or the file behind it. Native radios give arrow-key movement for free */
export function ViewSwitch({ value, onChange }: ViewSwitchProps) {
  const name = useId()

  return (
    <div className="view-switch" role="radiogroup" aria-label="Show recipe as">
      {MODES.map(({ mode, label }) => (
        <label key={mode} className="view-switch-option">
          <input
            type="radio"
            name={name}
            className="sr-only"
            checked={value === mode}
            onChange={() => onChange(mode)}
          />
          {label}
        </label>
      ))}
    </div>
  )
}
