import { List, Spin, Tag, Typography } from 'antd'

import type { QaPair } from '../../types'

function renderAnswer(answerType: QaPair['answerType']) {
  if (answerType === 'YES') return <Tag color="green">是</Tag>
  if (answerType === 'NO') return <Tag color="red">不是</Tag>
  if (answerType === 'WIN') return <Tag color="gold">答对了</Tag>
  if (answerType === 'INVALID') return <Tag>无效问题</Tag>
  if (answerType === 'PENDING')
    return (
      <Tag>
        <Spin size="small" />
      </Tag>
    )
  return <Tag>无法判断</Tag>
}

export function QaHistory(props: { qaPairs: QaPair[] }) {
  return (
    <div>
      <Typography.Title level={5} style={{ marginTop: 0 }}>
        当前问答记录
      </Typography.Title>
      <List
        size="small"
        dataSource={props.qaPairs}
        locale={{ emptyText: '还没有提问记录。' }}
        renderItem={(item) => (
          <List.Item>
            <div style={{ display: 'flex', gap: 12, width: '100%' }}>
              <div style={{ flex: 1 }}>
                <Typography.Text>{item.question}</Typography.Text>
              </div>
              <div>{renderAnswer(item.answerType)}</div>
            </div>
          </List.Item>
        )}
      />
    </div>
  )
}
