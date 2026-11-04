import { Pressable } from "react-native";
import type { CalendarDay } from "@/features/history/month-calendar";
import { Box, Text } from "@/theme/components";

interface MonthCalendarProps {
  weekdays: string[];
  weeks: (CalendarDay | null)[][];
  selectedDay: number | null;
  onPressDay: (day: number) => void;
}

const CELL_HEIGHT = 48;
const CELL_GAP = 6;

const stateLabel = { goal: "meta atingida", partial: "parcial", none: "sem jejum" };

interface DayCellProps {
  cell: CalendarDay;
  isSelected: boolean;
  onPress: (day: number) => void;
}

function DayCell({ cell, isSelected, onPress }: DayCellProps) {
  const isGoal = cell.state === "goal";
  const isPartial = cell.state === "partial";
  const background = isGoal
    ? "orange"
    : cell.isToday
      ? "orangeTint"
      : isPartial
        ? "surfaceRaised"
        : "transparent";

  return (
    <Pressable
      style={{ flex: 1 }}
      onPress={() => onPress(cell.day)}
      disabled={cell.isFuture}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected, disabled: cell.isFuture }}
      accessibilityLabel={`Dia ${cell.label}, ${cell.isToday ? "hoje, " : ""}${stateLabel[cell.state]}`}
    >
      <Box
        height={CELL_HEIGHT}
        borderRadius="md"
        backgroundColor={background}
        borderWidth={cell.isToday || isSelected ? 2 : 0}
        borderColor={isSelected ? (isGoal ? "orange" : "ink") : "orangeInk"}
        alignItems="center"
        justifyContent="center"
        overflow="hidden"
      >
        {isSelected && isGoal && (
          <Box
            position="absolute"
            top={2}
            left={2}
            right={2}
            bottom={2}
            borderRadius="sm"
            borderWidth={2}
            borderColor="ground"
          />
        )}
        <Text
          variant="calendarDay"
          color={isGoal ? "onOrange" : cell.isFuture ? "inkFaint" : "ink"}
        >
          {cell.label}
        </Text>
        {isPartial && (
          <Box
            position="absolute"
            left={6}
            right={6}
            bottom={4}
            height={3}
            borderRadius="sm"
            backgroundColor="track"
            overflow="hidden"
          >
            <Box
              height="100%"
              backgroundColor="orange"
              style={{ width: `${cell.progress * 100}%` }}
            />
          </Box>
        )}
      </Box>
    </Pressable>
  );
}

function LegendItem({ label, swatch }: { label: string; swatch: React.ReactNode }) {
  return (
    <Box flexDirection="row" alignItems="center" style={{ gap: 6 }}>
      {swatch}
      <Text variant="caption">{label}</Text>
    </Box>
  );
}

export function MonthCalendar({ weekdays, weeks, selectedDay, onPressDay }: MonthCalendarProps) {
  return (
    <Box>
      <Box flexDirection="row" style={{ gap: CELL_GAP, marginTop: 15, marginBottom: 10 }}>
        {weekdays.map((letter, index) => (
          <Box key={`${letter}-${index}`} flex={1} alignItems="center">
            <Text variant="label" color="inkMuted">
              {letter}
            </Text>
          </Box>
        ))}
      </Box>
      <Box style={{ gap: CELL_GAP }}>
        {weeks.map((week) => (
          <Box key={week.find(Boolean)?.day} flexDirection="row" style={{ gap: CELL_GAP }}>
            {week.map((cell, index) =>
              cell ? (
                <DayCell
                  key={cell.day}
                  cell={cell}
                  isSelected={cell.day === selectedDay}
                  onPress={onPressDay}
                />
              ) : (
                <Box key={`blank-${index}`} flex={1} />
              ),
            )}
          </Box>
        ))}
      </Box>
      <Box flexDirection="row" gap="s4" marginTop="s3">
        <LegendItem
          label="Meta atingida"
          swatch={
            <Box width={12} height={12} backgroundColor="orange" style={{ borderRadius: 3 }} />
          }
        />
        <LegendItem
          label="Parcial"
          swatch={
            <Box
              width={12}
              height={12}
              backgroundColor="surfaceRaised"
              overflow="hidden"
              justifyContent="flex-end"
              style={{ borderRadius: 3 }}
            >
              <Box height={3} backgroundColor="orange" />
            </Box>
          }
        />
        <LegendItem
          label="Hoje"
          swatch={
            <Box
              width={12}
              height={12}
              borderWidth={1.5}
              borderColor="orangeInk"
              backgroundColor="orangeTint"
              style={{ borderRadius: 3 }}
            />
          }
        />
      </Box>
    </Box>
  );
}
