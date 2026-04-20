import type { JudgeApiResponse, ThemeId } from '../types'

export async function startGame(themeId: ThemeId): Promise<{
  sessionId: string
  themeId: ThemeId
  startedAt: string
  instructions?: string
  startMessage?: string
}> {
  const res = await fetch('/api/game/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ themeId }),
  })
  if (!res.ok) throw new Error('开始游戏失败')
  return (await res.json()) as any
}

export async function submitQuestion(args: {
  sessionId: string
  question: string
}): Promise<JudgeApiResponse> {
  const res = await fetch('/api/game/question', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId: args.sessionId, question: args.question }),
  })

  if (!res.ok) {
    return { type: 'UNKNOWN', message: '网络错误' }
  }
  return (await res.json()) as JudgeApiResponse
}
