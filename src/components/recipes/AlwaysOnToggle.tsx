import { useWakeLock } from '../../hooks/useWakeLock'

export function AlwaysOnToggle() {
  const { supported, enabled, setEnabled } = useWakeLock()
  if (!supported) return null

  return (
    <label className="daynight" title="Keep the screen awake while you cook">
      <input
        type="checkbox"
        role="switch"
        aria-label="Always on: keep the screen awake while you cook"
        checked={enabled}
        onChange={(e) => setEnabled(e.target.checked)}
      />
      <span className="daynight-track" aria-hidden="true">
        <svg className="moon" viewBox="0 0 24 24" fill="currentColor">
          <path d="M16 4A9 9 0 1 1 5 16.5 9 9 0 0 0 16 4Z" />
          <polygon points="5.0,2.4 5.6,4.1 7.5,4.2 6.0,5.3 6.5,7.1 5.0,6.1 3.5,7.1 4.0,5.3 2.5,4.2 4.4,4.1" />
          <polygon points="10.5,5.8 11.0,7.3 12.6,7.3 11.4,8.3 11.8,9.8 10.5,8.9 9.2,9.8 9.6,8.3 8.4,7.3 10.0,7.3" />
          <polygon points="3.5,9.2 3.9,10.4 5.2,10.4 4.2,11.2 4.6,12.5 3.5,11.8 2.4,12.5 2.8,11.2 1.8,10.4 3.1,10.4" />
        </svg>
        <svg className="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="4.5" fill="currentColor" />
          <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
        </svg>
        <span className="daynight-knob" />
      </span>
    </label>
  )
}
