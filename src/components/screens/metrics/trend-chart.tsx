import { useWindowDimensions } from "react-native";
import Svg, { Circle, Line, Polyline } from "react-native-svg";
import { Box, Text } from "@/theme/components";
import { palette } from "@/theme/theme";

const HEIGHT = 127;
const SIDE_MARGIN = 40;
const AXIS = ["8 sem.", "6", "4", "2", "Agora"];
const HOUR_MS = 3_600_000;

interface TrendChartProps {
  points: (number | null)[];
  maxHours: number;
  goalHours: number;
}

export function TrendChart({ points, maxHours, goalHours }: TrendChartProps) {
  const { width: windowWidth } = useWindowDimensions();
  const width = windowWidth - SIDE_MARGIN;
  const yOf = (hours: number) => HEIGHT * (1 - Math.min(hours, maxHours) / maxHours);
  const inset = 8;
  const stepX = (width - inset * 2) / (points.length - 1);
  const placed = points.flatMap((point, index) =>
    point === null ? [] : [{ x: inset + index * stepX, y: yOf(point / HOUR_MS) }],
  );
  const last = placed.at(-1);
  const goalY = goalHours ? yOf(goalHours) : null;

  return (
    <Box marginTop="s5" accessibilityElementsHidden>
      <Svg width={width} height={HEIGHT + 8} style={{ overflow: "visible" }}>
        {[0, HEIGHT / 2, HEIGHT].map((y) => (
          <Line key={y} x1={0} x2={width} y1={y} y2={y} stroke={palette.line} strokeWidth={1} />
        ))}
        {goalY !== null && (
          <Line
            x1={0}
            x2={width}
            y1={goalY}
            y2={goalY}
            stroke={palette.lineStrong}
            strokeWidth={1.5}
            strokeDasharray="5 4"
          />
        )}
        {placed.length > 1 && (
          <Polyline
            points={placed.map(({ x, y }) => `${x},${y}`).join(" ")}
            fill="none"
            stroke={palette.orange}
            strokeWidth={3}
            strokeLinejoin="round"
          />
        )}
        {placed.map(({ x, y }) =>
          x === last?.x ? (
            <Circle key={x} cx={x} cy={y} r={7.5} fill={palette.orange} />
          ) : (
            <Circle
              key={x}
              cx={x}
              cy={y}
              r={4.5}
              fill={palette.ground}
              stroke={palette.orange}
              strokeWidth={2}
            />
          ),
        )}
      </Svg>
      <Box flexDirection="row" justifyContent="space-between" marginTop="s4">
        {AXIS.map((label) => (
          <Text key={label} variant="caption" fontSize={12} lineHeight={16}>
            {label}
          </Text>
        ))}
      </Box>
    </Box>
  );
}
