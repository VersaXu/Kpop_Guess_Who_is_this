import 'dotenv/config'
import express from 'express'
import { randomUUID } from 'node:crypto'

import { getEntry } from './kb.js'
import { generateRiddle } from './answerGenerator.js'
import { judgeQuestion } from './judge.js'
import type { GameSessionState, ThemeId } from './types.js'

const app = express()
app.use(express.json({ limit: '256kb' }))

const port = Number(process.env.PORT ?? 8787)

const sessions = new Map<string, GameSessionState>()

function isThemeId(v: unknown): v is ThemeId {
  return (
    v === 'kpop-groups' ||
    v === 'kpop-solo-artists' ||
    v === 'kpop-songs' ||
    v === 'kpop-mvs' ||
    v === 'kpop-events'
  )
}

function nowIso(): string {
  return new Date().toISOString()
}

function toSessionId(): string {
  return randomUUID()
}

function toStartMessage(themeName: string): string {
  return `我已经按照你选择的主题「${themeName}」提前设置好了一个谜底，现在可以开始向我提问了！`
}

function buildHint(entry: { type: string; structuredFacts: Record<string, unknown> }): string | null {
  const sf = entry.structuredFacts ?? {}
  const company = typeof sf.company === 'string' ? sf.company : undefined
  const debutYear = typeof sf.debutYear === 'number' ? sf.debutYear : undefined
  const releaseYear = typeof sf.releaseYear === 'number' ? sf.releaseYear : undefined
  const mainArtist = typeof sf.mainArtist === 'string' ? sf.mainArtist : undefined
  const country = typeof sf.country === 'string' ? sf.country : undefined

  if (entry.type === 'group') {
    if (company) return `提示：这个团体所属公司与「${company}」有关。`
    if (debutYear) return `提示：这个团体的出道年份与「${debutYear}」有关。`
    if (country) return `提示：这个团体与「${country}」有关。`
  }
  if (entry.type === 'person') {
    if (country) return `提示：这位歌手/人物与「${country}」有关。`
    if (company) return `提示：这位歌手/人物所属公司与「${company}」有关。`
  }
  if (entry.type === 'work') {
    if (mainArtist) return `提示：这部作品与「${mainArtist}」有关。`
    if (releaseYear) return `提示：这部作品的发布时间与「${releaseYear}」有关。`
  }
  if (entry.type === 'event') {
    if (country) return `提示：这个事件/节目与「${country}」有关。`
  }
  return null
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

async function handleGenerate(themeId: ThemeId, res: express.Response) {
  try {
    const { theme, answerId } = await generateRiddle({
      themeId,
      options: { minYearInclusive: 2000 },
    })
    const sessionId = toSessionId()
    const startedAt = nowIso()

    sessions.set(sessionId, { id: sessionId, themeId, answerId, startedAt, consecutiveNoCount: 0 })

    res.json({
      sessionId,
      themeId,
      startedAt,
      constraints: { minYearInclusive: 2000 },
      instructions: '请通过一个个可以用“是/不是”回答的问题来猜出谜底。',
      startMessage: toStartMessage(theme.name),
    })
  } catch (e) {
    if ((e as Error)?.message === 'NO_ELIGIBLE_ENTRIES') {
      res.status(400).json({ error: '该主题暂无满足“2000年之后”的可用谜底，请换一个主题。' })
      return
    }
    res.status(500).json({ error: '开始游戏失败' })
  }
}

app.post('/api/game/generate', async (req, res) => {
  const themeId = req.body?.themeId
  if (!isThemeId(themeId)) {
    res.status(400).json({ error: 'themeId 不合法' })
    return
  }
  await handleGenerate(themeId, res)
})

app.post('/api/game/start', async (req, res) => {
  const themeId = req.body?.themeId
  if (!isThemeId(themeId)) {
    res.status(400).json({ error: 'themeId 不合法' })
    return
  }
  await handleGenerate(themeId, res)
})

app.post('/api/game/question', async (req, res) => {
  const sessionId = req.body?.sessionId
  const question = req.body?.question
  if (typeof sessionId !== 'string' || sessionId.trim().length === 0) {
    res.status(400).json({ error: 'sessionId 不合法' })
    return
  }
  if (typeof question !== 'string' || question.trim().length === 0) {
    res.status(400).json({ error: '问题不能为空' })
    return
  }

  const session = sessions.get(sessionId)
  if (!session) {
    res.status(404).json({ error: '会话不存在' })
    return
  }

  try {
    const entry = await getEntry(session.themeId, session.answerId)
    const judged = await judgeQuestion({ entry, question: question.trim() })

    if (judged.type === 'WIN') {
      session.consecutiveNoCount = 0
      res.json({
        type: 'WIN',
        revealedAnswer: { canonicalName: entry.canonicalName },
      })
      return
    }

    if (judged.type === 'INVALID') {
      session.consecutiveNoCount = 0
      res.json({
        type: 'INVALID',
        message: '请使用可以用“是/不是”回答的单一句子来提问。',
      })
      return
    }

    if (judged.type === 'UNKNOWN') {
      session.consecutiveNoCount = 0
      res.json({
        type: 'UNKNOWN',
        message: '当前知识库无法判断这个问题，请换一个问题。',
      })
      return
    }

    if (judged.answer === 'NO') session.consecutiveNoCount += 1
    else session.consecutiveNoCount = 0

    const shouldHint = judged.answer === 'NO' && session.consecutiveNoCount >= 3
    const hint = shouldHint ? buildHint(entry) : null

    res.json({ type: 'ANSWER', answer: judged.answer, ...(hint ? { hint } : {}) })
  } catch {
    res.status(500).json({ type: 'UNKNOWN', message: '当前知识库无法判断这个问题，请换一个问题。' })
  }
})

app.listen(port, () => {
  console.log(`server listening on http://localhost:${port}`)
})
