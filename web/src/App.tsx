import { Layout, Tabs, Typography } from 'antd'

import { GameBoard } from './components/GameBoard'
import { GameResult } from './components/GameResult'
import { HistoryList } from './components/HistoryList'
import { ThemeSelector } from './components/ThemeSelector'
import { useGame } from './hooks/useGame'

const { Header, Content } = Layout

export default function App() {
  const game = useGame()

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center' }}>
        <Typography.Title level={4} style={{ margin: 0, color: 'white' }}>
          K-pop 猜谜小游戏
        </Typography.Title>
      </Header>
      <Content style={{ padding: 16, maxWidth: 1100, width: '100%', margin: '0 auto' }}>
        <Tabs
          defaultActiveKey="game"
          onChange={(k) => {
            if (k === 'history') game.refreshSessions()
          }}
          items={[
            {
              key: 'game',
              label: '游戏',
              children:
                game.phase === 'theme-selection' ? (
                  <ThemeSelector onSelect={(id) => void game.startNew(id)} />
                ) : game.phase === 'playing' && game.activeSession ? (
                  <GameBoard session={game.activeSession} onAsk={game.ask} onAbandon={game.abandon} />
                ) : game.phase === 'won' ? (
                  <GameResult
                    revealedAnswerName={game.activeSession?.revealedAnswerName}
                    onNewGame={game.restart}
                    onExit={game.restart}
                  />
                ) : null,
            },
            {
              key: 'history',
              label: '历史记录',
              children: <HistoryList sessions={game.sessions} />,
            },
          ]}
        />
      </Content>
    </Layout>
  )
}
