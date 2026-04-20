import { Alert, Button, Card, message, Space, Typography } from 'antd'
import { useState } from 'react'

import type { GameSession, JudgeApiResponse } from '../../types'
import { QaHistory } from '../QaHistory'
import { QuestionInput } from '../QuestionInput'

export function GameBoard(props: {
  session: GameSession
  onAsk: (question: string) => Promise<JudgeApiResponse>
  onAbandon: () => void
}) {
  const [loading, setLoading] = useState(false)
  const [msgApi, ctx] = message.useMessage()

  return (
    <div>
      {ctx}
      <Space direction="vertical" size={12} style={{ width: '100%' }}>
        <Card>
          <Space direction="vertical" style={{ width: '100%' }}>
            <Typography.Title level={4} style={{ marginTop: 0 }}>
              主题：{props.session.themeName}
            </Typography.Title>
            {props.session.startMessage ? <Alert type="info" showIcon message={props.session.startMessage} /> : null}
            <Typography.Text type="secondary">每次只提一个可以用“是/不是”回答的问题。</Typography.Text>
            <QuestionInput
              disabled={loading}
              loading={loading}
              onSubmit={async (q) => {
                setLoading(true)
                try {
                  const r = await props.onAsk(q)
                  if (r.type === 'INVALID') {
                    msgApi.warning(r.message ?? '请使用可以用“是/不是”回答的单一句子来提问。')
                  } else if (r.type === 'UNKNOWN') {
                    msgApi.info(r.message ?? '当前知识库无法判断这个问题，请换一个问题。')
                  } else if (r.type === 'ANSWER' && r.hint) {
                    msgApi.info(r.hint)
                  }
                } finally {
                  setLoading(false)
                }
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button danger onClick={props.onAbandon} disabled={loading}>
                退出本轮
              </Button>
            </div>
          </Space>
        </Card>
        <Card>
          <QaHistory qaPairs={props.session.qaPairs} />
        </Card>
      </Space>
    </div>
  )
}
