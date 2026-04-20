import { loadTheme, pickRandomEntryId } from './kb.js'
import type { AnswerEntry, ThemeData, ThemeId } from './types.js'

export interface GenerateOptions {
  minYearInclusive: number
}

function getEntryYear(entry: AnswerEntry): number | null {
  const sf = entry.structuredFacts ?? {}
  const debutYear = typeof sf.debutYear === 'number' ? sf.debutYear : null
  const releaseYear = typeof sf.releaseYear === 'number' ? sf.releaseYear : null
  const startYear = typeof (sf as any).startYear === 'number' ? ((sf as any).startYear as number) : null
  return debutYear ?? releaseYear ?? startYear
}

function filterEligibleEntries(theme: ThemeData, options: GenerateOptions): AnswerEntry[] {
  return theme.entries.filter((e) => {
    const y = getEntryYear(e)
    if (y === null) return false
    return y >= options.minYearInclusive
  })
}

export async function generateRiddle(args: {
  themeId: ThemeId
  options: GenerateOptions
}): Promise<{
  theme: ThemeData
  answerId: string
}> {
  const theme = await loadTheme(args.themeId)
  const eligible = filterEligibleEntries(theme, args.options)
  if (eligible.length === 0) {
    throw new Error('NO_ELIGIBLE_ENTRIES')
  }

  const picked = pickRandomEntryId({ ...theme, entries: eligible })
  return { theme, answerId: picked }
}

