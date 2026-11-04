import type { ReactNode } from "react";
import { Box, Text } from "@/theme/components";

interface MetricSectionProps {
  title: string;
  headline: string;
  children?: ReactNode;
}

export function MetricSection({ title, headline, children }: MetricSectionProps) {
  return (
    <Box style={{ marginTop: 38 }}>
      <Text variant="bannerTitle" color="inkMuted" accessibilityRole="header">
        {title}
      </Text>
      <Text variant="bodyStrong" style={{ marginTop: 6 }}>
        {headline}
      </Text>
      {children}
    </Box>
  );
}
