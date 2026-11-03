import { useEffect, type ReactNode } from "react";
import Svg, { Circle, Path, Text as SvgText } from "react-native-svg";
import Animated, { useAnimatedProps, useSharedValue, withTiming } from "react-native-reanimated";
import { Box } from "../../theme/components";
import { fonts, palette } from "../../theme/theme";
import { duration, timing } from "../../theme/motion";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// Mostrador segmentado: uma fatia por hora da meta, com rótulos a cada quarto.
const DIAL = 296;
const PAD = 24; // espaço para os rótulos de hora fora do anel
const SIZE = DIAL + PAD * 2;
const C = SIZE / 2;
const R = 124;
const STROKE = 18;

type DialState = "preparing" | "active" | "completed";

interface FastingDialProps {
  progress: number;
  targetHours: number;
  state: DialState;
  children: ReactNode;
}

const polar = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
};

const arcPath = (a0: number, a1: number) => {
  const [x0, y0] = polar(R, a0);
  const [x1, y1] = polar(R, a1);
  return `M${x0} ${y0}A${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
};

export function FastingDial({ progress, targetHours, state, children }: FastingDialProps) {
  const n = Math.max(1, Math.min(48, Math.round(targetHours)));
  const step = 360 / n;
  const gap = n > 30 ? 1.6 : 2.4;
  const filled = progress * n;

  const now = useSharedValue(progress);
  useEffect(() => {
    now.value = withTiming(progress, timing(duration.slow));
  }, [progress]);

  const nowProps = useAnimatedProps(() => {
    const a = now.value * 2 * Math.PI;
    return { cx: C + R * Math.sin(a), cy: C - R * Math.cos(a) };
  });

  const segments = [];
  for (let i = 0; i < n; i++) {
    const a0 = i * step + gap / 2;
    const a1 = (i + 1) * step - gap / 2;
    segments.push(
      <Path
        key={`t${i}`}
        d={arcPath(a0, a1)}
        fill="none"
        stroke={state === "preparing" ? palette.line : palette.track}
        strokeWidth={STROKE}
      />,
    );
    if (filled >= i + 1) {
      segments.push(
        <Path
          key={`f${i}`}
          d={arcPath(a0, a1)}
          fill="none"
          stroke={palette.orange}
          strokeWidth={STROKE}
        />,
      );
    } else if (filled > i) {
      const a = a0 + (a1 - a0) * (filled - i);
      if (a > a0 + 0.2) {
        segments.push(
          <Path
            key={`p${i}`}
            d={arcPath(a0, a)}
            fill="none"
            stroke={palette.orange}
            strokeWidth={STROKE}
          />,
        );
      }
    }
  }

  const labels = [];
  for (let i = 0; i < n; i += Math.max(1, Math.round(n / 4))) {
    const [x, y] = polar(R + 26, i * step);
    labels.push(
      <SvgText
        key={`l${i}`}
        x={x}
        y={y + 4}
        textAnchor="middle"
        fill={palette.inkFaint}
        fontFamily={fonts.semiBold}
        fontSize={11}
      >
        {`${i} h`}
      </SvgText>,
    );
  }

  return (
    <Box width={SIZE} height={SIZE} alignSelf="center" alignItems="center" justifyContent="center">
      <Svg width={SIZE} height={SIZE} style={{ position: "absolute" }} accessibilityElementsHidden>
        {segments}
        {labels}
        {state === "active" && (
          <AnimatedCircle
            r={8}
            fill={palette.ink}
            stroke={palette.ground}
            strokeWidth={3}
            animatedProps={nowProps}
          />
        )}
      </Svg>
      <Box alignItems="center">{children}</Box>
    </Box>
  );
}
