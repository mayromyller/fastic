import { useEffect } from "react";
import { Image } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { duration, timing } from "@/theme/motion";

const MASCOT_WIDTH = 384;
const MASCOT_RATIO = 1536 / 1024;

interface WelcomeHeroProps {
  height: number;
}

export function WelcomeHero({ height }: WelcomeHeroProps) {
  const animatedHeight = useSharedValue(height);

  useEffect(() => {
    animatedHeight.value = withTiming(height, timing(duration.base));
  }, [animatedHeight, height]);

  const style = useAnimatedStyle(() => ({ height: animatedHeight.value }));

  return (
    <Animated.View style={[{ overflow: "hidden", alignItems: "center" }, style]}>
      <Image
        source={require("@/assets/images/mascot/mascot-smiling.png")}
        accessibilityLabel="Mascote do Fastic: um cronômetro laranja sorridente comemorando"
        style={{ marginTop: -30, width: MASCOT_WIDTH, height: MASCOT_WIDTH * MASCOT_RATIO }}
      />
    </Animated.View>
  );
}
