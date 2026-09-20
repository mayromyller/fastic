import { ScrollView, Pressable } from 'react-native';
import { Box, Text } from '../../theme/components';

const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

interface MonthPillSelectorProps {
  selectedMonth: string;
  onSelect: (month: string) => void;
  availableMonths: string[];
}

export function MonthPillSelector({ selectedMonth, onSelect, availableMonths }: MonthPillSelectorProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {availableMonths.map((monthKey) => {
        const monthIndex = parseInt(monthKey.split('-')[1], 10) - 1;
        const isSelected = monthKey === selectedMonth;

        return (
          <Pressable key={monthKey} onPress={() => onSelect(monthKey)}>
            <Box
              paddingHorizontal="m"
              paddingVertical="s"
              borderRadius="pill"
              backgroundColor={isSelected ? 'brandPill' : 'transparent'}
            >
              <Text
                variant="body"
                color={isSelected ? 'white' : 'textLabel'}
                fontWeight={isSelected ? '700' : '400'}
              >
                {MONTHS[monthIndex]}
              </Text>
            </Box>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
