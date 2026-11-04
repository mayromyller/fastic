import { Check } from "lucide-react-native";
import { Box, Text } from "@/theme/components";
import { palette } from "@/theme/theme";

interface WeekDay {
  day: number;
  label: string;
  dayOfMonth: string;
  done: boolean;
  isToday: boolean;
}

export function WeekStrip({ days }: { days: WeekDay[] }) {
  return (
    <Box flexDirection="row" marginTop="s6">
      {days.map((day) => (
        <Box
          key={day.day}
          flex={1}
          alignItems="center"
          accessibilityLabel={`Dia ${day.dayOfMonth}, ${day.done ? "meta atingida" : "sem meta"}`}
        >
          <Text variant="label" color={day.isToday ? "ink" : "inkMuted"}>
            {day.label}
          </Text>
          <Box
            width={44}
            height={44}
            marginTop="s2"
            borderRadius="sm"
            backgroundColor={day.done ? "orange" : day.isToday ? "orangeTint" : "track"}
            borderWidth={day.isToday && !day.done ? 1.5 : 0}
            borderColor="orange"
            alignItems="center"
            justifyContent="center"
          >
            {day.done && <Check size={24} color={palette.onOrange} strokeWidth={1.75} />}
          </Box>
          <Text variant="caption" marginTop="s1">
            {day.dayOfMonth}
          </Text>
        </Box>
      ))}
    </Box>
  );
}
