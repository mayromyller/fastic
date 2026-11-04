import { DotLottie } from "@lottiefiles/dotlottie-react-native";
import { Image } from "react-native";
import Animated, { FadeIn, useReducedMotion } from "react-native-reanimated";
import type { FastingBannerContent } from "@/features/fasting/fasting-banner";
import { Box, Text } from "@/theme/components";
import { duration } from "@/theme/motion";

interface FastingBannerProps {
  content: FastingBannerContent;
}

export function FastingBanner({ content }: FastingBannerProps) {
  const reduceMotion = useReducedMotion();

  if (content.kind === "entrance") {
    return (
      <Box paddingHorizontal="s5" accessibilityLabel="Mascote do Fastic acenando">
        <DotLottie
          source={require("@/assets/lottie/mascot-waving.lottie")}
          style={{ width: 150, height: 150 }}
          autoplay={!reduceMotion}
          loop
        />
      </Box>
    );
  }

  return (
    <Box
      marginHorizontal="s5"
      minHeight={120}
      paddingVertical="s4"
      borderRadius="lg"
      backgroundColor="ink"
      overflow="hidden"
      justifyContent="center"
      style={{ paddingLeft: 18, paddingRight: 116 }}
      accessibilityLiveRegion="polite"
    >
      <Image
        source={require("@/assets/images/mascot/mascot-peeking.png")}
        style={{ position: "absolute", right: 0, bottom: -4, width: 102, height: 108 }}
      />
      <Animated.View key={content.body} entering={FadeIn.duration(duration.base)}>
        <Text variant="bannerTitle">{content.title}</Text>
        <Text variant="bannerBody">{content.body}</Text>
      </Animated.View>
    </Box>
  );
}
