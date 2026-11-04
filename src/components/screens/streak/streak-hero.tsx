import { DotLottie } from "@lottiefiles/dotlottie-react-native";
import { useReducedMotion } from "react-native-reanimated";
import { Box, Text } from "@/theme/components";

const STACKED_FROM_DIGITS = 4;

interface StreakHeroProps {
  value: string;
  unit: string;
  flame: "active" | "idle";
}

export function StreakHero({ value, unit, flame }: StreakHeroProps) {
  const reduceMotion = useReducedMotion();
  const isStacked = value.length >= STACKED_FROM_DIGITS;

  return (
    <Box>
      <Text variant="bannerTitle" color="inkMuted">
        Sequência atual
      </Text>
      <Box flexDirection="row" alignItems="center">
        <Box width={108} height={108} alignItems="center" justifyContent="center">
          <DotLottie
            source={
              flame === "active"
                ? require("@/assets/lottie/streak-flame.lottie")
                : require("@/assets/lottie/streak-flame-idle.lottie")
            }
            style={{ width: 108, height: 108 }}
            autoplay={flame === "idle" || !reduceMotion}
            loop={flame === "active"}
          />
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
            fontSize={isStacked ? 64 : 96}
            lineHeight={isStacked ? 68 : 100}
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
