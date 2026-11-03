import { useEffect } from "react";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { Box } from "../theme/components";
import { palette } from "../theme/theme";
import { duration, timing } from "../theme/motion";

interface RadioProps {
  selected: boolean;
}

export function Radio({ selected }: RadioProps) {
  const scale = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    scale.value = withTiming(selected ? 1 : 0, timing(duration.base));
  }, [selected]);

  const dotStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Box
      width={24}
      height={24}
      borderRadius="full"
      borderWidth={1.5}
      borderColor={selected ? "orange" : "lineStrong"}
      alignItems="center"
      justifyContent="center"
    >
      <Animated.View
        style={[
          { width: 12, height: 12, borderRadius: 6, backgroundColor: palette.orange },
          dotStyle,
        ]}
      />
    </Box>
  );
}
