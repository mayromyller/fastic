import { Box, Text } from "@/theme/components";
import { fonts } from "@/theme/theme";

interface WeekBarsProps {
  days: { day: number; label: string; done: boolean; isToday: boolean }[];
}

export function WeekBars({ days }: WeekBarsProps) {
  return (
    <Box flexDirection="row" gap="s1" accessibilityElementsHidden>
      {days.map(({ day, label, done, isToday }) => (
        <Box key={day} width={14} alignItems="center" gap="s1">
          <Box
            width={14}
            height={22}
            style={{ borderRadius: 4 }}
            backgroundColor={done ? "orange" : isToday ? "orangeTint" : "track"}
            borderWidth={!done && isToday ? 2 : 0}
            borderColor="orange"
          />
          <Text
            color={isToday ? "ink" : "inkMuted"}
            style={{ fontFamily: fonts.semiBold, fontSize: 12, lineHeight: 12 }}
          >
            {label}
          </Text>
        </Box>
      ))}
    </Box>
  );
}
