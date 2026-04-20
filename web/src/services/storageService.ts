import type { GameSession } from '../types'

const STORAGE_KEY = 'kpop-guess:sessions'

export function loadSessions(): GameSession[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as GameSession[]
    if (!Array.isArray(parsed)) return []
    return parsed
  } catch {
    return []
  }
}

export function saveSessions(sessions: GameSession[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions))
}

export function upsertSession(session: GameSession): GameSession[] {
  const existing = loadSessions()
  const idx = existing.findIndex((s) => s.id === session.id)
  const next = idx === -1 ? [session, ...existing] : existing.map((s) => (s.id === session.id ? session : s))
  saveSessions(next)
  return next
}

