import { Button, Form, Input } from 'antd'

export function QuestionInput(props: {
  disabled?: boolean
  loading?: boolean
  onSubmit: (question: string) => void
}) {
  const [form] = Form.useForm<{ question: string }>()

  return (
    <Form
      form={form}
      layout="inline"
      onFinish={(v) => {
        props.onSubmit(v.question)
        form.resetFields()
      }}
      style={{ width: '100%' }}
    >
      <Form.Item
        name="question"
        rules={[
          { required: true, message: '请输入你的问题' },
          { max: 200, message: '最多 200 个字符' },
        ]}
        style={{ flex: 1, minWidth: 260 }}
      >
        <Input disabled={props.disabled} placeholder="请输入一个可以用“是/不是”回答的问题…" />
      </Form.Item>
      <Form.Item>
        <Button type="primary" htmlType="submit" disabled={props.disabled} loading={props.loading}>
          提问
        </Button>
      </Form.Item>
    </Form>
  )
}
