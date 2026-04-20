import { Button, Space, Typography } from 'antd'

export function GameResult(props: { revealedAnswerName?: string; onNewGame: () => void; onExit: () => void }) {
  return (
    <div>
      <Typography.Title level={3} style={{ marginTop: 0 }}>
        恭喜你，你回答正确了！
      </Typography.Title>
      {props.revealedAnswerName ? (
        <Typography.Paragraph>
          谜底：<Typography.Text strong>{props.revealedAnswerName}</Typography.Text>
        </Typography.Paragraph>
      ) : null}
      <Space>
        <Button type="primary" onClick={props.onNewGame}>
          再来一局
        </Button>
        <Button onClick={props.onExit}>返回主题选择</Button>
      </Space>
    </div>
  )
}
