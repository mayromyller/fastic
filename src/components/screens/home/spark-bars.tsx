import { Box } from "@/theme/components";

interface SparkBarsProps {
  bars: { scale: number; empty: boolean }[];
}

export function SparkBars({ bars }: SparkBarsProps) {
  return (
    <Box
      flexDirection="row"
      alignItems="flex-end"
      height={40}
      style={{ gap: 3 }}
      accessibilityElementsHidden
    >
      {bars.map(({ scale, empty }, index) => (
        <Box
          key={index}
          width={5}
          height={40 * scale}
          style={{ borderRadius: 2 }}
          backgroundColor={empty ? "lineStrong" : "orange"}
        />
      ))}
    </Box>
  );
}
