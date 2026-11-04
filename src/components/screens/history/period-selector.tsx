import { Pressable } from "react-native";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react-native";
import { Box, Text } from "@/theme/components";
import { palette } from "@/theme/theme";

interface MonthArrowProps {
  icon: typeof ChevronLeft;
  label: string;
  disabled: boolean;
  onPress: () => void;
}

function MonthArrow({ icon: Icon, label, disabled, onPress }: MonthArrowProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
    >
      {({ pressed }) => (
        <Box
          width={48}
          height={48}
          borderRadius="md"
          borderWidth={1.5}
          borderColor="lineStrong"
          backgroundColor={pressed ? "surfaceRaised" : "transparent"}
          alignItems="center"
          justifyContent="center"
        >
          <Icon size={20} color={disabled ? palette.inkFaint : palette.ink} strokeWidth={1.75} />
        </Box>
      )}
    </Pressable>
  );
}

interface PeriodSelectorProps {
  monthName: string;
  year: string;
  summary: string;
  canGoBack: boolean;
  canGoForward: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onOpenMonth: () => void;
  onOpenYear: () => void;
}

export function PeriodSelector({
  monthName,
  year,
  summary,
  canGoBack,
  canGoForward,
  onPrevious,
  onNext,
  onOpenMonth,
  onOpenYear,
}: PeriodSelectorProps) {
  return (
    <Box marginTop="s6">
      <Box flexDirection="row" alignItems="center" justifyContent="space-between">
        <MonthArrow
          icon={ChevronLeft}
          label="Mês anterior"
          disabled={!canGoBack}
          onPress={onPrevious}
        />
        <Box flexDirection="row" alignItems="center" gap="s2">
          <Pressable
            onPress={onOpenMonth}
            accessibilityRole="button"
            accessibilityLabel={`Escolher mês, ${monthName}`}
          >
            <Box minHeight={48} justifyContent="center">
              <Text variant="title">{monthName}</Text>
            </Box>
          </Pressable>
          <Pressable
            onPress={onOpenYear}
            accessibilityRole="button"
            accessibilityLabel={`Escolher ano, ${year}`}
          >
            <Box minHeight={48} flexDirection="row" alignItems="center" gap="s2">
              <Text variant="title" color="inkMuted">
                {year}
              </Text>
              <ChevronDown size={20} color={palette.ink} strokeWidth={1.75} />
            </Box>
          </Pressable>
        </Box>
        <MonthArrow
          icon={ChevronRight}
          label="Próximo mês"
          disabled={!canGoForward}
          onPress={onNext}
        />
      </Box>
      <Text variant="caption" textAlign="center" fontSize={15}>
        {summary}
      </Text>
    </Box>
  );
}
