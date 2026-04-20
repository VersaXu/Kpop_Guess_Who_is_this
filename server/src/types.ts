export type ThemeId =
  | 'kpop-groups'
  | 'kpop-solo-artists'
  | 'kpop-songs'
  | 'kpop-mvs'
  | 'kpop-events'

export type AnswerType = 'person' | 'group' | 'event' | 'work'

export interface AnswerEntry {
  id: string
  canonicalName: string
  aliases: string[]
  type: AnswerType
  structuredFacts: Record<string, string | number | string[] | undefined>
  textFacts: { id: string; text: string; sourceUrl?: string }[]
}

export interface ThemeData {
  id: ThemeId
  name: string
  description: string
  entries: AnswerEntry[]
}

export type JudgeResultType = 'ANSWER' | 'WIN' | 'INVALID' | 'UNKNOWN'
export type JudgeAnswer = 'YES' | 'NO'

export interface JudgeResult {
  type: JudgeResultType
  answer?: JudgeAnswer
}

export interface GameSessionState {
  id: string
  themeId: ThemeId
  answerId: string
  startedAt: string
  consecutiveNoCount: number
}
