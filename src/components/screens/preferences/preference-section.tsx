import type { ReactNode } from "react";
import { Box, Text } from "@/theme/components";

interface PreferenceSectionProps {
  title: string;
  children: ReactNode;
}

export function PreferenceSection({ title, children }: PreferenceSectionProps) {
  return (
    <Box style={{ marginBottom: 46 }}>
      <Text variant="bannerTitle" color="inkMuted" accessibilityRole="header">
        {title}
      </Text>
      {children}
    </Box>
  );
}
