import { Layout, LayoutContent, Text } from "@astryxdesign/core";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/blank")({
  component: BlankPage,
});

function BlankPage() {
  return (
    <Layout
      content={
        <LayoutContent>
          <Text type="large">New Page</Text>
        </LayoutContent>
      }
    />
  );
}
