import { Card, Col, Row, Typography } from 'antd'

import { themes } from '../../constants/themes'
import type { ThemeId } from '../../types'

export function ThemeSelector(props: { onSelect: (themeId: ThemeId) => void }) {
  return (
    <div>
      <Typography.Title level={3} style={{ marginTop: 0 }}>
        请选择一个主题
      </Typography.Title>
      <Row gutter={[16, 16]}>
        {themes.map((t) => (
          <Col key={t.id} xs={24} sm={12} lg={8}>
            <Card hoverable onClick={() => props.onSelect(t.id)} title={t.name}>
              <Typography.Text type="secondary">{t.description}</Typography.Text>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  )
}
