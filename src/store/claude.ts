import { create } from 'zustand'

const STORAGE_KEY = 'commeat-claude-key'
const ENV_KEY = (import.meta.env.VITE_ANTHROPIC_API_KEY as string | undefined) || null

interface ClaudeStore {
  apiKey: string | null
  setApiKey: (apiKey: string) => void
  clearApiKey: () => void
}

function loadStored(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

/** The reader's own Claude key, kept in this browser. A key in .env.local stands in during development */
export const useClaudeStore = create<ClaudeStore>((set) => ({
  apiKey: loadStored() ?? ENV_KEY,

  setApiKey: (apiKey) => {
    localStorage.setItem(STORAGE_KEY, apiKey)
    set({ apiKey })
  },

  clearApiKey: () => {
    localStorage.removeItem(STORAGE_KEY)
    set({ apiKey: null })
  },
}))
