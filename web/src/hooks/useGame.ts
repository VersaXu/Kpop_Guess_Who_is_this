import { useCallback, useMemo, useState } from 'react'

import { themeNameById } from '../constants/themes'
import { startGame, submitQuestion } from '../services/judgeService'
import { loadSessions, upsertSession } from '../services/storageService'
import type { GamePhase, GameSession, JudgeApiResponse, ThemeId } from '../types'
import { newId } from '../utils/id'

export function useGame() {
  const [phase, setPhase] = useState<GamePhase>('theme-selection')
  const [activeSession, setActiveSession] = useState<GameSession | null>(null)
  const [sessions, setSessions] = useState<GameSession[]>(() => loadSessions())

  const canAsk = useMemo(() => phase === 'playing' && !!activeSession, [phase, activeSession])

  const startNew = useCallback(async (themeId: ThemeId) => {
    const started = await startGame(themeId)
    const s: GameSession = {
      id: newId(),
      backendSessionId: started.sessionId,
      themeId,
      themeName: themeNameById(themeId),
      startMessage: started.startMessage,
      startedAt: started.startedAt,
      qaPairs: [],
    }
    setActiveSession(s)
    setPhase('playing')
  }, [])

  const recordAndUpdateActive = useCallback((next: GameSession) => {
    setActiveSession(next)
  }, [])

  const ask = useCallback(
    async (question: string): Promise<JudgeApiResponse> => {
      if (!activeSession) return { type: 'UNKNOWN', message: '当前没有进行中的会话' }
      const trimmed = question.trim()
      if (!trimmed) return { type: 'INVALID', message: '问题不能为空' }

      const qaId = newId()
      const pendingAt = new Date().toISOString()
      const pendingSession: GameSession = {
        ...activeSession,
        qaPairs: [...activeSession.qaPairs, { id: qaId, question: trimmed, answerType: 'PENDING', createdAt: pendingAt }],
      }
      recordAndUpdateActive(pendingSession)

      const judged = await submitQuestion({
        sessionId: pendingSession.backendSessionId,
        question: trimmed,
      })

      if (judged.type === 'ANSWER') {
        const next: GameSession = {
          ...pendingSession,
          qaPairs: pendingSession.qaPairs.map((p) => (p.id === qaId ? { ...p, answerType: judged.answer } : p)),
        }
        recordAndUpdateActive(next)
        return judged
      }

      if (judged.type === 'WIN') {
        const revealed = judged.revealedAnswer?.canonicalName
        const endedAt = new Date().toISOString()
        const next: GameSession = {
          ...pendingSession,
          endedAt,
          result: 'won',
          revealedAnswerName: revealed,
          qaPairs: pendingSession.qaPairs.map((p) => (p.id === qaId ? { ...p, answerType: 'WIN', createdAt: endedAt } : p)),
        }
        recordAndUpdateActive(next)
        setSessions(upsertSession(next))
        setPhase('won')
        return judged
      }

      if (judged.type === 'INVALID') {
        const next: GameSession = {
          ...pendingSession,
          qaPairs: pendingSession.qaPairs.map((p) => (p.id === qaId ? { ...p, answerType: 'INVALID' } : p)),
        }
        recordAndUpdateActive(next)
        return judged
      }

      if (judged.type === 'UNKNOWN') {
        const next: GameSession = {
          ...pendingSession,
          qaPairs: pendingSession.qaPairs.map((p) => (p.id === qaId ? { ...p, answerType: 'UNKNOWN' } : p)),
        }
        recordAndUpdateActive(next)
        return judged
      }

      return judged
    },
    [activeSession, recordAndUpdateActive],
  )

  const abandon = useCallback(() => {
    if (!activeSession) return
    const endedAt = new Date().toISOString()
    const next: GameSession = { ...activeSession, endedAt, result: 'abandoned' }
    setActiveSession(null)
    setSessions(upsertSession(next))
    setPhase('theme-selection')
  }, [activeSession])

  const restart = useCallback(() => {
    setActiveSession(null)
    setPhase('theme-selection')
  }, [])

  const refreshSessions = useCallback(() => {
    setSessions(loadSessions())
  }, [])

  return {
    phase,
    canAsk,
    activeSession,
    sessions,
    startNew,
    ask,
    abandon,
    restart,
    refreshSessions,
  }
}
