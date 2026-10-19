import { CircleCheck, CircleX } from 'lucide-react-native';
import { Box, Text } from '../../theme/components';
import { palette, type ColorKey } from '../../theme/theme';

type SessionTone = 'met' | 'below' | 'interrupted';

interface SessionListItemProps {
  dayLabel: string;
  protocolLabel: string;
  duration: string;
  ratio: number;
  statusText: string;
  tone: SessionTone;
}

const toneColor: Record<SessionTone, ColorKey> = { met: 'orangeInk', below: 'inkMuted', interrupted: 'danger' };

// Linha de sessão: lista de leitura no ground, sem card, com divisória.
export function SessionListItem({ dayLabel, protocolLabel, duration, ratio, statusText, tone }: SessionListItemProps) {
  const isInterrupted = tone === 'interrupted';
  const Icon = isInterrupted ? CircleX : CircleCheck;
  const color = toneColor[tone];

  return (
    <Box paddingVertical="s4" gap="s2" borderBottomWidth={1} borderBottomColor="line">
      <Box flexDirection="row" justifyContent="space-between" alignItems="flex-end" gap="s3">
        <Box flexShrink={1}>
          <Text variant="bodyStrong">{dayLabel}</Text>
          <Text variant="caption">{protocolLabel}</Text>
        </Box>
        <Text variant="numeral" numberOfLines={1}>{duration}</Text>
      </Box>
      <Box flexDirection="row" alignItems="center" gap="s3">
        <Box flex={1} height={4} borderRadius="full" backgroundColor="track" overflow="hidden">
          <Box
            height={4}
            width={`${Math.min(1, Math.max(0, ratio)) * 100}%`}
            backgroundColor={isInterrupted ? 'danger' : 'orange'}
          />
        </Box>
        <Box flexDirection="row" alignItems="center" gap="s1">
          <Icon size={16} color={palette[color as keyof typeof palette]} strokeWidth={1.75} />
          <Text variant="label" color={color}>{statusText}</Text>
        </Box>
      </Box>
    </Box>
  );
}
