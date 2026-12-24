import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import BackIcon from '../../assets/icons/back.svg?react'

/** The way back to the shelf, at the start of a page header */
export function BackLink({ children }: { children: ReactNode }) {
  return (
    <Link to="/" className="btn btn-ghost back-link no-underline">
      <BackIcon />
      {children}
    </Link>
  )
}
