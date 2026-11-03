import { Box } from "../theme/components";

interface RulerProps {
  fastHours: number | null;
  eatHours: number | null;
  on?: boolean;
  height?: number;
}

// Régua de 24 h: jejum e janela proporcionais. on = laranja + sálvia (linha selecionada).
export function Ruler({ fastHours, eatHours, on = false, height = 8 }: RulerProps) {
  if (!fastHours) {
    return <Box height={height} borderRadius="sm" backgroundColor="track" />;
  }

  return (
    <Box flexDirection="row" height={height} style={{ gap: 3 }} accessibilityElementsHidden>
      <Box flex={fastHours} borderRadius="sm" backgroundColor={on ? "orange" : "lineStrong"} />
      {!!eatHours && (
        <Box flex={eatHours} borderRadius="sm" backgroundColor={on ? "windowMark" : "track"} />
      )}
    </Box>
  );
}
