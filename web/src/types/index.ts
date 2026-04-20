export type ThemeId =
  | 'kpop-groups'
  | 'kpop-solo-artists'
  | 'kpop-songs'
  | 'kpop-mvs'
  | 'kpop-events'

export interface ThemeMeta {
  id: ThemeId
  name: string
  description: string
}

export type GamePhase = 'theme-selection' | 'playing' | 'won'

export type QaAnswerType = 'YES' | 'NO' | 'INVALID' | 'UNKNOWN' | 'WIN' | 'PENDING'

export interface QaPair {
  id: string
  question: string
  answerType: QaAnswerType
  createdAt: string
}

export type GameResult = 'won' | 'abandoned'

export interface GameSession {
  id: string
  backendSessionId: string
  themeId: ThemeId
  themeName: string
  startMessage?: string
  startedAt: string
  endedAt?: string
  result?: GameResult
  revealedAnswerName?: string
  qaPairs: QaPair[]
}

export type JudgeApiResponse =
  | { type: 'ANSWER'; answer: 'YES' | 'NO'; hint?: string }
  | { type: 'WIN'; revealedAnswer?: { canonicalName: string } }
  | { type: 'INVALID'; message?: string }
  | { type: 'UNKNOWN'; message?: string }
