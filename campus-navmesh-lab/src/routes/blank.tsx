import { createFileRoute } from '@tanstack/react-router'
import { Layout, LayoutContent, Text } from '@astryxdesign/core'

export const Route = createFileRoute('/blank')({
  component: BlankPage,
})

function BlankPage() {
  return (
    <Layout
      content={
        <LayoutContent>
          <Text type="large">New Page</Text>
        </LayoutContent>
      }
    />
  )
}
