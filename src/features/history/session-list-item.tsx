import { CircleCheck, CircleX } from "lucide-react-native";
import { Box, Text } from "../../theme/components";
import { fonts, palette, type ColorKey } from "../../theme/theme";

type SessionTone = "met" | "below" | "interrupted";

interface SessionListItemProps {
  day: string;
  dayCaption: string;
  protocolLabel: string;
  duration: string;
  statusText: string;
  tone: SessionTone;
}

const toneColor: Record<SessionTone, ColorKey> = {
  met: "orangeInk",
  below: "inkMuted",
  interrupted: "danger",
};

// Linha de sessão: bloco de data à esquerda, duração e status à direita, com divisória.
export function SessionListItem({
  day,
  dayCaption,
  protocolLabel,
  duration,
  statusText,
  tone,
}: SessionListItemProps) {
  const Icon = tone === "interrupted" ? CircleX : CircleCheck;
  const color = toneColor[tone];

  return (
    <Box
      flexDirection="row"
      gap="s4"
      paddingVertical="s3"
      borderBottomWidth={1}
      borderBottomColor="line"
    >
      <Box
        width={56}
        height={64}
        borderRadius="sm"
        backgroundColor="surfaceRaised"
        alignItems="center"
        justifyContent="center"
      >
        <Text variant="numeral" lineHeight={24}>
          {day}
        </Text>
        <Text variant="label" color="inkMuted">
          {dayCaption}
        </Text>
      </Box>
      <Box flex={1} minWidth={0} justifyContent="center" gap="s1">
        <Box
          flexDirection="row"
          alignItems="baseline"
          justifyContent="space-between"
          flexWrap="wrap"
          gap="s2"
        >
          <Text variant="numeral" numberOfLines={1}>
            {duration}
          </Text>
          <Text variant="label" color="inkMuted">
            {protocolLabel}
          </Text>
        </Box>
        <Box flexDirection="row" alignItems="center" gap="s1">
          <Icon size={16} color={palette[color as keyof typeof palette]} strokeWidth={1.75} />
          <Text variant="caption" fontFamily={fonts.semiBold} color={color}>
            {statusText}
          </Text>
        </Box>
      </Box>
    </Box>
  );
}
