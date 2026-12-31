import { useCallback, useEffect, useState } from 'react'
import {
  DEFAULT_SONIC_CHARACTER,
  SONIC_ROSTER,
  SONIC_STORAGE_KEY,
  SonicCharacterId,
  getSonicCharacter,
} from './roster'

function readStoredCharacter(): SonicCharacterId {
  if (typeof window === 'undefined') return DEFAULT_SONIC_CHARACTER
  try {
    const raw = window.localStorage.getItem(SONIC_STORAGE_KEY)
    if (raw && SONIC_ROSTER.some((c) => c.id === raw)) {
      return raw as SonicCharacterId
    }
  } catch {
    // Ignore storage errors (private mode, quota, etc.)
  }
  return DEFAULT_SONIC_CHARACTER
}

function writeStoredCharacter(id: SonicCharacterId): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(SONIC_STORAGE_KEY, id)
  } catch {
    // Ignore storage errors.
  }
}

export function useSonicCharacterSelection() {
  const [selectedId, setSelectedId] = useState<SonicCharacterId>(readStoredCharacter)

  const selectCharacter = useCallback((id: SonicCharacterId) => {
    setSelectedId(id)
    writeStoredCharacter(id)
  }, [])

  // Keep multiple tabs synced if localStorage changes
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === SONIC_STORAGE_KEY && e.newValue && SONIC_ROSTER.some((c) => c.id === e.newValue)) {
        setSelectedId(e.newValue as SonicCharacterId)
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  return {
    selectedId,
    character: getSonicCharacter(selectedId),
    selectCharacter,
  }
}
