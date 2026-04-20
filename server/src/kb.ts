import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import type { AnswerEntry, ThemeData, ThemeId } from './types.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const themeFileById: Record<ThemeId, string> = {
  'kpop-groups': 'kpop-groups.json',
  'kpop-solo-artists': 'kpop-solo-artists.json',
  'kpop-songs': 'kpop-songs.json',
  'kpop-mvs': 'kpop-mvs.json',
  'kpop-events': 'kpop-events.json',
}

function kbThemesDir(): string {
  return path.resolve(__dirname, '..', 'kb', 'themes')
}

export async function loadTheme(themeId: ThemeId): Promise<ThemeData> {
  const fileName = themeFileById[themeId]
  const absPath = path.join(kbThemesDir(), fileName)
  const raw = await readFile(absPath, 'utf-8')
  const parsed = JSON.parse(raw) as ThemeData

  if (!parsed?.id || parsed.id !== themeId) throw new Error(`Invalid theme file for ${themeId}`)
  if (!Array.isArray(parsed.entries) || parsed.entries.length === 0)
    throw new Error(`Theme ${themeId} has no entries`)

  return parsed
}

export async function getEntry(themeId: ThemeId, answerId: string): Promise<AnswerEntry> {
  const theme = await loadTheme(themeId)
  const entry = theme.entries.find((e) => e.id === answerId)
  if (!entry) throw new Error(`Answer not found: ${themeId}/${answerId}`)
  return entry
}

export function pickRandomEntryId(theme: ThemeData): string {
  const i = Math.floor(Math.random() * theme.entries.length)
  return theme.entries[i]!.id
}
