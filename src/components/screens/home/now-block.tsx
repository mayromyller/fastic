import { Box, Text } from "@/theme/components";

interface NowBlockProps {
  label: string;
  title: string;
  subtitle: string;
  progress: number | null;
}

export function NowBlock({ label, title, subtitle, progress }: NowBlockProps) {
  return (
    <Box marginTop="s4" paddingBottom="s4" borderBottomWidth={1} borderBottomColor="line">
      <Text variant="label" color={progress === null ? "inkMuted" : "orangeInk"}>
        {label}
      </Text>
      <Text variant="homeHero" style={{ marginTop: 5 }}>
        {title}
      </Text>
      <Text variant="body" color="inkMuted" style={{ marginTop: 3 }}>
        {subtitle}
      </Text>
      {progress !== null && (
        <Box height={8} borderRadius="sm" backgroundColor="track" overflow="hidden" marginTop="s4">
          <Box height="100%" backgroundColor="orange" style={{ width: `${progress * 100}%` }} />
        </Box>
      )}
    </Box>
  );
}
