import { Box, Text } from '../../theme/components';
import { Check, X } from 'lucide-react-native';

interface HistoryEntryCardProps {
  dayLabel: string;
  duration: string;
  protocolLabel: string;
  completionPct: number;
  status: 'completed' | 'interrupted';
}

export function HistoryEntryCard({ dayLabel, duration, protocolLabel, completionPct, status }: HistoryEntryCardProps) {
  const isCompleted = status === 'completed';

  return (
    <Box
      flexDirection="row"
      alignItems="center"
      backgroundColor="backgroundElevated"
      borderRadius="m"
      padding="m"
      gap="m"
    >
      <Box
        width={44}
        height={44}
        borderRadius="pill"
        backgroundColor={isCompleted ? 'successBg' : 'dangerBg'}
        justifyContent="center"
        alignItems="center"
      >
        {isCompleted ? (
          <Check size={22} color="#FFFFFF" />
        ) : (
          <X size={22} color="#FFFFFF" />
        )}
      </Box>

      <Box flex={1}>
        <Text variant="body" color="textPrimary">{dayLabel}</Text>
        <Text variant="body" color="textSecondary" marginTop="xxs">{duration}</Text>
      </Box>

      <Box alignItems="flex-end">
        <Box
          paddingHorizontal="xs"
          paddingVertical="xxs"
          borderRadius="s"
          backgroundColor="brandPill"
          style={{ opacity: 0.2 }}
        >
          <Text variant="badge">{protocolLabel}</Text>
        </Box>
        <Text
          variant="statLabel"
          color={isCompleted ? 'textMuted' : 'danger'}
          marginTop="xs"
        >
          {isCompleted ? `${completionPct}% da meta` : 'Interrompido'}
        </Text>
      </Box>
    </Box>
  );
}
