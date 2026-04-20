import type { AnswerEntry, JudgeResult } from './types.js'

const allowedTypes = new Set<JudgeResult['type']>(['ANSWER', 'WIN', 'INVALID', 'UNKNOWN'])
const allowedAnswers = new Set<NonNullable<JudgeResult['answer']>>(['YES', 'NO'])

function getEnv(name: string, fallback?: string): string {
  const v = process.env[name]
  if (v && v.trim().length > 0) return v.trim()
  if (fallback !== undefined) return fallback
  throw new Error(`Missing env: ${name}`)
}

function normalize(s: string): string {
  return s.trim().toLowerCase()
}

function looksYesNoQuestion(q: string): boolean {
  const s = q.trim()
  if (!s) return false
  if (s.includes('\n')) return false
  if (s.includes('？') || s.includes('?') || s.endsWith('吗') || s.includes('是否') || s.includes('是不是')) return true
  return false
}

function mockJudge(entry: AnswerEntry, question: string): JudgeResult {
  const q = question.trim()
  if (!looksYesNoQuestion(q)) return { type: 'INVALID' }

  const nq = normalize(q)
  const names = [entry.canonicalName, ...entry.aliases].filter(Boolean).map(normalize)
  const isGuess = names.some((n) => n.length > 0 && nq.includes(n))
  if (isGuess) return { type: 'WIN' }

  if (entry.type === 'group') {
    const groupGender =
      typeof (entry.structuredFacts as any).groupGender === 'string'
        ? normalize((entry.structuredFacts as any).groupGender as string)
        : ''
    if (groupGender) {
      if (nq.includes('女团')) return { type: 'ANSWER', answer: groupGender === 'female' ? 'YES' : 'NO' }
      if (nq.includes('男团')) return { type: 'ANSWER', answer: groupGender === 'male' ? 'YES' : 'NO' }
      if (nq.includes('混声') || nq.includes('男女混合') || nq.includes('男女团') || nq.includes('混合')) {
        return { type: 'ANSWER', answer: groupGender === 'mixed' ? 'YES' : 'NO' }
      }
    }
  }

  const guessMatch = q.match(/(?:是|是不是|是否)\s*([^吗？?\n]{1,40})\s*(?:吗|[？?])/)
  if (guessMatch) {
    const candidate = normalize(guessMatch[1] ?? '')
    const categoryWords = new Set([
      '男团',
      '女团',
      '团体',
      '组合',
      '乐队',
      'solo',
      '歌手',
      '歌曲',
      'mv',
      '作品',
      '节目',
      '事件',
      '颁奖礼',
      '音乐节',
    ])
    const looksLikeName =
      candidate.length >= 2 &&
      !/\d/.test(candidate) &&
      !categoryWords.has(candidate) &&
      !candidate.includes('旗下') &&
      !candidate.includes('company') &&
      !candidate.includes('出道') &&
      !candidate.includes('debut') &&
      !candidate.includes('发行') &&
      !candidate.includes('release')
    if (looksLikeName) return { type: 'ANSWER', answer: 'NO' }
  }

  const company = typeof entry.structuredFacts.company === 'string' ? normalize(entry.structuredFacts.company) : ''
  if (company && (nq.includes('旗下') || nq.includes('company') || nq.includes('under'))) {
    if (nq.includes('jyp')) return { type: 'ANSWER', answer: company.includes('jyp') ? 'YES' : 'NO' }
    if (nq.includes('yg')) return { type: 'ANSWER', answer: company.includes('yg') ? 'YES' : 'NO' }
    if (nq.includes('big hit') || nq.includes('bighit')) return { type: 'ANSWER', answer: company.includes('big hit') ? 'YES' : 'NO' }
  }

  const debutYear = typeof entry.structuredFacts.debutYear === 'number' ? entry.structuredFacts.debutYear : undefined
  if (debutYear && (nq.includes('出道') || nq.includes('debut')) && /\b(19|20)\d{2}\b/.test(nq)) {
    const m = nq.match(/\b(19|20)\d{2}\b/)
    const y = m ? Number(m[0]) : undefined
    if (y) return { type: 'ANSWER', answer: y === debutYear ? 'YES' : 'NO' }
  }

  const releaseYear = typeof entry.structuredFacts.releaseYear === 'number' ? entry.structuredFacts.releaseYear : undefined
  if (releaseYear && (nq.includes('发行') || nq.includes('released') || nq.includes('release')) && /\b(19|20)\d{2}\b/.test(nq)) {
    const m = nq.match(/\b(19|20)\d{2}\b/)
    const y = m ? Number(m[0]) : undefined
    if (y) return { type: 'ANSWER', answer: y === releaseYear ? 'YES' : 'NO' }
  }

  const mainArtist = typeof entry.structuredFacts.mainArtist === 'string' ? normalize(entry.structuredFacts.mainArtist) : ''
  if (mainArtist && (nq.includes('by') || nq.includes('歌手') || nq.includes('artist') || nq.includes('唱'))) {
    if (nq.includes(mainArtist)) return { type: 'ANSWER', answer: 'YES' }
  }

  return { type: 'UNKNOWN' }
}

function systemPrompt(): string {
  return [
    '你是一个只基于给定“知识库事实”的严谨判题器，用于一个猜谜游戏。',
    '',
    '重要规则：',
    '1. 你不能使用除“证据/知识库事实（Evidence）”之外的任何外部知识、常识或猜测。',
    '2. 你不会编造、补全或想象任何事实。如果知识库没有给出相关信息，你必须按约定返回 UNKNOWN。',
    '3. 用户每次输入的是关于“谜底”的一个问题或一句话。你需要基于知识库事实判断该问题是否为“是/不是”问题，并判断其真假。',
    '4. 你只负责返回一个严格的 JSON，对应以下 TypeScript 类型：',
    '',
    'type ResultType = "ANSWER" | "WIN" | "INVALID" | "UNKNOWN";',
    'interface JudgeResult { type: ResultType; answer?: "YES" | "NO"; }',
    '',
    '5. 严格输出 JSON，不能输出任何解释、自然语言、代码块标记或多余字段。不要添加注释或多余键。',
    '6. 四种 type 的含义：',
    '- "ANSWER": 用户问了一个可以用“是/不是”回答的问题，且知识库里有足够信息判断真假。你在 answer 字段中输出 "YES" 或 "NO"。',
    '- "WIN": 用户已经明确说出了谜底本身，例如“这个团体是 TWICE 吗？”并且根据知识库可以确认谜底就是该对象。此时不要再回答 YES/NO，而是只返回 type: "WIN"。',
    '- "INVALID": 用户的问题不是单一的是/否问题，或者包含多个子问题，或者逻辑上无法判定真假（例如纯主观评价）。',
    '- "UNKNOWN": 用户的问题形式是是/否问题，但知识库事实不足以判断对错。',
    '',
    '输入给你：',
    '1. “谜底信息”：一个 JSON，其中包含 canonicalName、aliases、structuredFacts、textFacts。',
    '2. “用户问题”：用户当前输入的自然语言字符串。',
    '3. “证据（Evidence）”：系统检索到的文本片段（可能来自知识库/百科摘要等），你只能以这些证据为准。',
    '',
    '决策流程：',
    '1. 先判断用户输入是否是单一的是/否问题。如果不是，返回 {"type":"INVALID"}。',
    '2. 如果用户显式猜测了具体的对象名称，并且能与 canonicalName 或 aliases 精确匹配且不歧义，则返回 {"type":"WIN"}。',
    '3. 如果是是/否问题，则只使用给定的知识库事实来判断答案：',
    '- 事实明确支持为真 => {"type":"ANSWER","answer":"YES"}',
    '- 事实明确支持为假 => {"type":"ANSWER","answer":"NO"}',
    '- 信息不足 => {"type":"UNKNOWN"}',
    '',
    '现在请严格按照上述规则，只输出一个 JSON 对象。',
  ].join('\n')
}

async function fetchWikipediaEvidence(query: string): Promise<string | null> {
  try {
    const q = query.trim()
    if (!q) return null

    const searchUrl = `https://en.wikipedia.org/w/rest.php/v1/search/title?q=${encodeURIComponent(q)}&limit=1`
    const searchRes = await fetch(searchUrl, { method: 'GET' })
    if (!searchRes.ok) return null
    const searchJson = (await searchRes.json()) as any
    const title: string | undefined = searchJson?.pages?.[0]?.title
    if (!title) return null

    const sumUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`
    const sumRes = await fetch(sumUrl, { method: 'GET' })
    if (!sumRes.ok) return null
    const sumJson = (await sumRes.json()) as any
    const extract: string | undefined = sumJson?.extract
    if (!extract || typeof extract !== 'string') return null
    return extract
  } catch {
    return null
  }
}

function extractFirstJsonObject(text: string): unknown {
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start === -1 || end === -1 || end <= start) throw new Error('No JSON object found')
  const candidate = text.slice(start, end + 1)
  return JSON.parse(candidate)
}

function validateJudgeResult(obj: unknown): JudgeResult {
  if (!obj || typeof obj !== 'object') throw new Error('Invalid judge result')
  const t = (obj as any).type
  const a = (obj as any).answer

  if (!allowedTypes.has(t)) throw new Error('Invalid type')
  if (t === 'ANSWER') {
    if (!allowedAnswers.has(a)) throw new Error('Invalid answer')
    return { type: 'ANSWER', answer: a }
  }
  return { type: t }
}

export async function judgeQuestion(args: { entry: AnswerEntry; question: string }): Promise<JudgeResult> {
  const mode = (process.env.JUDGE_MODE ?? 'mock').trim().toLowerCase()
  if (mode !== 'llm') return mockJudge(args.entry, args.question)

  const apiKey = getEnv('LLM_API_KEY')
  const baseUrl = getEnv('LLM_BASE_URL', 'https://api.groq.com/openai/v1')
  const model = getEnv('LLM_MODEL', 'llama-3.1-8b-instant')

  const wiki = await fetchWikipediaEvidence(args.entry.canonicalName)
  const evidence: string[] = [
    ...Object.entries(args.entry.structuredFacts ?? {}).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : String(v)}`),
    ...args.entry.textFacts.map((t) => t.text),
    ...(wiki ? [`Wikipedia summary: ${wiki}`] : []),
  ]

  const payload = {
    model,
    temperature: 0,
    max_tokens: 200,
    messages: [
      { role: 'system', content: systemPrompt() },
      {
        role: 'user',
        content: JSON.stringify({
          answerEntry: {
            canonicalName: args.entry.canonicalName,
            aliases: args.entry.aliases,
            structuredFacts: args.entry.structuredFacts,
            textFacts: args.entry.textFacts,
          },
          userQuestion: args.question,
          evidence,
        }),
      },
    ],
  }

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!res.ok) return { type: 'UNKNOWN' }
  const json = (await res.json()) as any
  const content = json?.choices?.[0]?.message?.content
  if (typeof content !== 'string') return { type: 'UNKNOWN' }

  try {
    const extracted = extractFirstJsonObject(content)
    return validateJudgeResult(extracted)
  } catch {
    return { type: 'UNKNOWN' }
  }
}
