import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { IconButton } from './IconButton'
import CloseIcon from '../../assets/icons/close.svg?react'

export interface DialogProps {
  open: boolean
  onClose: () => void
  title?: string
  size?: 'md' | 'lg'
  children: ReactNode
}

const sizeStyles = {
  md: { maxWidth: '32rem' },
  lg: { maxWidth: '42rem' },
}

export function Dialog({ open, onClose, title, size = 'md', children }: DialogProps) {
  // Stays mounted after closing until the fade-out ends, showing what it held when it closed
  const [mounted, setMounted] = useState(open)
  const [content, setContent] = useState({ title, size, children })
  if (open && !mounted) setMounted(true)
  if (open && (content.children !== children || content.title !== title || content.size !== size)) {
    setContent({ title, size, children })
  }

  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, onClose])

  if (!mounted) return null

  return createPortal(
    // inert while closing, so the page behind is usable straight away
    <div className={`dialog fixed inset-0 z-50 flex items-center justify-center p-4${open ? '' : ' is-closing'}`} inert={!open}>
      <div
        className="dialog-backdrop absolute inset-0"
        style={{ background: 'var(--overlay-bg)' }}
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={content.title ? 'dialog-title' : undefined}
        onAnimationEnd={(e) => { if (!open && e.target === e.currentTarget) setMounted(false) }}
        className="card dialog-panel relative w-full flex flex-col max-h-[80vh]"
        style={{ ...sizeStyles[content.size], boxShadow: 'var(--e-3)' }}
      >
        {content.title && (
          <div
            className="flex-none flex items-center justify-between px-6 py-4"
            style={{ borderBottom: '1px solid var(--border-default)' }}
          >
            <h2
              id="dialog-title"
              className="t-h3"
              style={{ margin: 0 }}
            >
              {content.title}
            </h2>
            <IconButton label="Close" variant="ghost" onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-6">{content.children}</div>
      </div>
    </div>,
    document.body,
  )
}
