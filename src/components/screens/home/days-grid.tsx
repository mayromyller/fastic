import { Box } from "@/theme/components";
import type { ColorKey } from "@/theme/theme";

const backgrounds: Record<string, ColorKey> = {
  met: "orange",
  partial: "orangeTint",
  empty: "track",
};

interface DaysGridProps {
  days: { state: string; isToday: boolean }[];
}

export function DaysGrid({ days }: DaysGridProps) {
  return (
    <Box flexDirection="row" flexWrap="wrap" gap="s1" width={94} accessibilityElementsHidden>
      {days.map(({ state, isToday }, index) => (
        <Box
          key={index}
          width={10}
          height={10}
          style={{ borderRadius: 3 }}
          backgroundColor={backgrounds[state]}
          borderWidth={isToday || state === "partial" ? 1.5 : 0}
          borderColor={isToday ? "ink" : "orange"}
        />
      ))}
    </Box>
  );
}
