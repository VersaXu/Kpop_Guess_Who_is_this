import { DatePicker, Drawer, Input, List, Select, Space, Tag, Typography } from 'antd'
import dayjs from 'dayjs'
import { useMemo, useState } from 'react'

import { themes, themeNameById } from '../../constants/themes'
import type { GameSession, ThemeId } from '../../types'
import { QaHistory } from '../QaHistory'

type ResultFilter = 'all' | 'won' | 'abandoned'
type ThemeFilter = 'all' | ThemeId

export function HistoryList(props: { sessions: GameSession[] }) {
  const [themeFilter, setThemeFilter] = useState<ThemeFilter>('all')
  const [resultFilter, setResultFilter] = useState<ResultFilter>('all')
  const [keyword, setKeyword] = useState<string>('')
  const [range, setRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null)
  const [selected, setSelected] = useState<GameSession | null>(null)

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase()
    return props.sessions.filter((s) => {
      if (themeFilter !== 'all' && s.themeId !== themeFilter) return false
      if (resultFilter !== 'all' && s.result !== resultFilter) return false
      if (range?.[0] && dayjs(s.startedAt).isBefore(range[0], 'day')) return false
      if (range?.[1] && dayjs(s.startedAt).isAfter(range[1], 'day')) return false
      if (kw) {
        const hit = s.qaPairs.some(
          (p) => p.question.toLowerCase().includes(kw) || p.answerType.toLowerCase().includes(kw),
        )
        if (!hit) return false
      }
      return true
    })
  }, [keyword, props.sessions, range, resultFilter, themeFilter])

  return (
    <div>
      <Typography.Title level={3} style={{ marginTop: 0 }}>
        历史记录
      </Typography.Title>
      <Space wrap style={{ marginBottom: 12 }}>
        <Select
          value={themeFilter}
          style={{ width: 220 }}
          onChange={(v) => setThemeFilter(v)}
          options={[
            { value: 'all', label: '全部主题' },
            ...themes.map((t) => ({ value: t.id, label: t.name })),
          ]}
        />
        <Select
          value={resultFilter}
          style={{ width: 180 }}
          onChange={(v) => setResultFilter(v)}
          options={[
            { value: 'all', label: '全部结果' },
            { value: 'won', label: '已答对' },
            { value: 'abandoned', label: '已退出' },
          ]}
        />
        <DatePicker.RangePicker value={range as any} onChange={(v) => setRange(v)} />
        <Input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="关键词（问题/回答）"
          style={{ width: 220 }}
          allowClear
        />
      </Space>
      <List
        dataSource={filtered}
        locale={{ emptyText: '暂无历史记录。' }}
        renderItem={(s) => (
          <List.Item onClick={() => setSelected(s)} style={{ cursor: 'pointer' }}>
            <List.Item.Meta
              title={
                <Space>
                  <span>{themeNameById(s.themeId)}</span>
                  {s.result === 'won' ? (
                    <Tag color="green">已答对</Tag>
                  ) : s.result === 'abandoned' ? (
                    <Tag>已退出</Tag>
                  ) : null}
                </Space>
              }
              description={
                <Space wrap>
                  <Typography.Text type="secondary">{dayjs(s.startedAt).format('YYYY-MM-DD HH:mm')}</Typography.Text>
                  <Typography.Text type="secondary">轮次：{s.qaPairs.length}</Typography.Text>
                  {s.revealedAnswerName ? (
                    <Typography.Text type="secondary">谜底：{s.revealedAnswerName}</Typography.Text>
                  ) : null}
                </Space>
              }
            />
          </List.Item>
        )}
      />
      <Drawer
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `${themeNameById(selected.themeId)}（本局详情）` : ''}
        width={520}
      >
        {selected ? (
          <Space direction="vertical" style={{ width: '100%' }} size={12}>
            <div>
              <Typography.Text type="secondary">开始时间：</Typography.Text>{' '}
              <Typography.Text>{dayjs(selected.startedAt).format('YYYY-MM-DD HH:mm')}</Typography.Text>
            </div>
            {selected.endedAt ? (
              <div>
                <Typography.Text type="secondary">结束时间：</Typography.Text>{' '}
                <Typography.Text>{dayjs(selected.endedAt).format('YYYY-MM-DD HH:mm')}</Typography.Text>
              </div>
            ) : null}
            {selected.revealedAnswerName ? (
              <div>
                <Typography.Text type="secondary">谜底：</Typography.Text>{' '}
                <Typography.Text strong>{selected.revealedAnswerName}</Typography.Text>
              </div>
            ) : null}
            <QaHistory qaPairs={selected.qaPairs} />
          </Space>
        ) : null}
      </Drawer>
    </div>
  )
}
