import { Box, Text, Card } from '../../theme/components';
import type { Theme } from '../../theme/theme';
import type { LucideIcon } from 'lucide-react-native';

interface StatCardProps {
  icon: LucideIcon;
  iconColor?: string;
  iconBg?: keyof Theme['colors'];
  label: string;
  value: string;
  suffix?: string;
}

export function StatCard({
  icon: Icon,
  iconColor = '#6063EE',
  iconBg = 'iconBgIndigo',
  label,
  value,
  suffix,
}: StatCardProps) {
  return (
    <Card variant="stat" flex={1} padding="m">
      <Box
        width={40}
        height={40}
        borderRadius="pill"
        backgroundColor={iconBg}
        justifyContent="center"
        alignItems="center"
        marginBottom="s"
      >
        <Icon size={20} color={iconColor} />
      </Box>
      <Text variant="statLabel">{label}</Text>
      <Box flexDirection="row" alignItems="baseline" gap="xs">
        <Text variant="statNumber">{value}</Text>
        {suffix && <Text variant="statLabel">{suffix}</Text>}
      </Box>
    </Card>
  );
}
