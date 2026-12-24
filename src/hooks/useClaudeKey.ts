import { useCallback } from 'react'
import { useClaudeStore } from '../store/claude'
import { validateApiKey } from '../lib/extractor'

export function useClaudeKey() {
  const { apiKey, setApiKey, clearApiKey } = useClaudeStore()

  /** Stores the key only once Claude has accepted it */
  const saveKey = useCallback(
    async (key: string) => {
      await validateApiKey(key)
      setApiKey(key)
    },
    [setApiKey],
  )

  return { apiKey, saveKey, removeKey: clearApiKey }
}
