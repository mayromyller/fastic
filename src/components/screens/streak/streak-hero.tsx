import { useRef } from "react";
import { DotLottie, type Dotlottie } from "@lottiefiles/dotlottie-react-native";
import { useReducedMotion } from "react-native-reanimated";
import { Box, Text } from "@/theme/components";

const STACKED_FROM_DIGITS = 4;
const FLAME_SIZE = 96;
const INTRO_SEGMENT: [number, number] = [0, 60];
const IDLE_SEGMENT: [number, number] = [60, 120];

function heroNumberSize(digits: number) {
  if (digits < STACKED_FROM_DIGITS) return { fontSize: 96, lineHeight: 100 };
  return digits === STACKED_FROM_DIGITS
    ? { fontSize: 80, lineHeight: 84 }
    : { fontSize: 64, lineHeight: 68 };
}

function ActiveFlame() {
  const reduceMotion = useReducedMotion();
  const player = useRef<Dotlottie>(null);

  const startIdleLoop = () => {
    if (reduceMotion) return;
    player.current?.setSegment(IDLE_SEGMENT[0], IDLE_SEGMENT[1]);
    player.current?.setLoop(true);
    player.current?.play();
  };

  return (
    <DotLottie
      ref={player}
      source={require("@/assets/lottie/streak-flame.lottie")}
      style={{ width: FLAME_SIZE, height: FLAME_SIZE }}
      segment={reduceMotion ? IDLE_SEGMENT : INTRO_SEGMENT}
      onComplete={startIdleLoop}
      autoplay
    />
  );
}

function IdleFlame() {
  return (
    <DotLottie
      source={require("@/assets/lottie/streak-flame-idle.lottie")}
      style={{ width: FLAME_SIZE, height: FLAME_SIZE }}
      autoplay
    />
  );
}

interface StreakHeroProps {
  value: string;
  unit: string;
  flame: "active" | "idle";
}

export function StreakHero({ value, unit, flame }: StreakHeroProps) {
  const isStacked = value.length >= STACKED_FROM_DIGITS;
  const heroSize = heroNumberSize(value.length);

  return (
    <Box>
      <Text variant="bannerTitle" color="inkMuted">
        Sequência atual
      </Text>
      <Box flexDirection="row" alignItems="center">
        <Box width={108} style={{ marginLeft: -2, marginTop: 8, marginBottom: -4 }}>
          {flame === "active" ? <ActiveFlame /> : <IdleFlame />}
        </Box>
        <Box
          flex={1}
          flexDirection={isStacked ? "column" : "row"}
          alignItems={isStacked ? "flex-start" : "baseline"}
          columnGap="s2"
          accessibilityLabel={`${value} ${unit}`}
        >
          <Text
            variant="streakHero"
            fontSize={heroSize.fontSize}
            lineHeight={heroSize.lineHeight}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {value}
          </Text>
          <Text variant="numeral" color="inkMuted">
            {unit}
          </Text>
        </Box>
      </Box>
    </Box>
  );
}
