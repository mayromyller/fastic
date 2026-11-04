import { Easing, ReduceMotion } from "react-native-reanimated";

// Movimento do DS: ease-out expo, sem mola nem overshoot. Reduce motion = corte seco.
export const duration = {
  fast: 150,
  base: 240,
  slow: 420,
};

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

export const timing = (ms: number) => ({
  duration: ms,
  easing: easeOut,
  reduceMotion: ReduceMotion.System,
});

export const screenAnimation = {
  drillDown: "slide_from_right",
  context: "fade_from_bottom",
  reduced: "fade",
} as const;
