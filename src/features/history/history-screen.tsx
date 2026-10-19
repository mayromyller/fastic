import { useState, useMemo, useEffect } from 'react';
import { Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Box, Text } from '../../theme/components';
import { StatCard } from './StatCard';
import { MonthPillSelector } from './MonthPillSelector';
import { HistoryEntryCard } from './session-list-item';
import { YearPicker } from './YearPicker';
import { useFastingHistory } from './use-fasting-history';
import { ArrowLeft, Calendar, Flame } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';

function formatDayLabel(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Hoje';
  if (date.toDateString() === yesterday.toDateString()) return 'Ontem';

  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  return `${date.getDate()} de ${months[date.getMonth()]}`;
}

function formatDuration(ms: number): string {
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${String(minutes).padStart(2, '0')}m`;
}

export function HistoryScreen() {
  const router = useRouter();
  const { totalFasts, currentStreak, sessionsByMonth, protocols } = useFastingHistory();

  const [selectedYear, setSelectedYear] = useState(() => {
    const now = new Date();
    return String(now.getFullYear());
  });

  const sortedMonths = useMemo(() =>
    Object.keys(sessionsByMonth)
      .filter((key) => key.startsWith(selectedYear))
      .sort((a, b) => b.localeCompare(a)),
    [sessionsByMonth, selectedYear]
  );

  const [selectedMonth, setSelectedMonth] = useState(sortedMonths[0] || '');

  useEffect(() => {
    if (sortedMonths.length > 0 && !sortedMonths.includes(selectedMonth)) {
      setSelectedMonth(sortedMonths[0]);
    }
  }, [sortedMonths, selectedMonth]);

  const monthSessions = sessionsByMonth[selectedMonth] || [];

  const availableYears = useMemo(() => {
    const years = new Set<string>();
    Object.keys(sessionsByMonth).forEach((key) => {
      years.add(key.split('-')[0]);
    });
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [sessionsByMonth]);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Box flex={1} bg="mainBackground" paddingHorizontal="xl">
        <Box flexDirection="row" alignItems="center" gap="m" marginTop="xl" marginBottom="m">
          <Pressable onPress={() => router.back()}>
            <Box
              width={40}
              height={40}
              borderRadius="pill"
              backgroundColor="backgroundElevated"
              justifyContent="center"
              alignItems="center"
            >
              <ArrowLeft size={20} color="#E2E2E9" />
            </Box>
          </Pressable>
          <Text variant="screenTitle" style={{ fontSize: 28 }}>Histórico de Jejum</Text>
        </Box>

        <Box flexDirection="row" gap="m" marginBottom="xl">
          <StatCard
            icon={Calendar}
            iconColor="#C0C1FF"
            iconBg="iconBgIndigo"
            label="Total de Jejuns"
            value={String(totalFasts)}
          />
          <StatCard
            icon={Flame}
            iconColor="#FD761A"
            iconBg="iconBgOrange"
            label="Sequência Atual"
            value={String(currentStreak)}
            suffix="dias"
          />
        </Box>

        <Box flexDirection="row" justifyContent="space-between" alignItems="center" marginBottom="m">
          <Text variant="cardValue" color="textPrimary">Neste Mês</Text>
          <YearPicker
            selectedYear={selectedYear}
            availableYears={availableYears}
            onSelect={setSelectedYear}
          />
        </Box>

        <Box marginBottom="l">
          <MonthPillSelector
            selectedMonth={selectedMonth}
            onSelect={setSelectedMonth}
            availableMonths={sortedMonths}
          />
        </Box>

        <Animated.FlatList
          data={monthSessions}
          keyExtractor={(item: any) => item.id}
          itemLayoutAnimation={FadeIn.duration(300)}
          renderItem={({ item }: any) => {
            const protocol = protocols[item.protocolId] as any;
            const pct = Math.round((item.actualDurationMs / item.targetDurationMs) * 100);
            return (
              <Animated.View entering={FadeIn.duration(300)}>
                <Box marginBottom="m">
                  <HistoryEntryCard
                    dayLabel={formatDayLabel(new Date(item.startedAt).toISOString())}
                    duration={formatDuration(item.actualDurationMs)}
                    protocolLabel={protocol?.label || '16:8'}
                    completionPct={pct}
                    status={item.status}
                  />
                </Box>
              </Animated.View>
            );
          }}
          ListEmptyComponent={
            <Box alignItems="center" paddingVertical="xxl">
              <Text variant="body" color="textMuted">Nenhuma sessão neste mês</Text>
            </Box>
          }
        />
      </Box>
    </SafeAreaView>
  );
}
