import type { ReactNode } from "react";
import { Box, Text } from "@/theme/components";

interface MetricSectionProps {
  title: string;
  headline: string;
  children?: ReactNode;
}

export function MetricSection({ title, headline, children }: MetricSectionProps) {
  return (
    <Box marginTop="s10">
      <Text variant="bannerTitle" color="inkMuted" accessibilityRole="header">
        {title}
      </Text>
      <Text variant="headline" fontSize={17} lineHeight={24} marginTop="s2">
        {headline}
      </Text>
      {children}
    </Box>
  );
}
