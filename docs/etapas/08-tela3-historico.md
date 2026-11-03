# Etapa 08 — Tela 3: Histórico de Jejum

## Objetivo

Implementar a `HistoryScreen` completa: cabeçalho com botão voltar, StatCards (total + sequência), MonthPillSelector, lista de HistoryEntryCard com dados reais do store, e botão "Carregar mais meses".

## Pré-requisitos

- [ ] Etapa 04 concluída → `04-navigation.md`
- [ ] Etapa 05 concluída → `05-shared-components.md`
- [ ] Etapa 03 concluída → `03-store-tinybase.md`

## Arquivos a criar/modificar

| Arquivo                                      | Ação      | Descrição                                            |
| -------------------------------------------- | --------- | ---------------------------------------------------- |
| `src/features/history/HistoryScreen.tsx`     | Criar     | Tela principal: cabeçalho + stats + pills + lista    |
| `src/features/history/StatCard.tsx`          | Criar     | Card de estatística (ícone + label + valor)          |
| `src/features/history/MonthPillSelector.tsx` | Criar     | ScrollView horizontal de pills de mês                |
| `src/features/history/HistoryEntryCard.tsx`  | Criar     | Card de sessão: ícone status + dia + duração + badge |
| `src/features/history/YearPicker.tsx`        | Criar     | Expo UI Picker nativo para selecionar ano            |
| `src/features/history/useFastingHistory.ts`  | Criar     | Hook: dados agrupados, streak, filtros               |
| `app/historico.tsx`                          | Modificar | Substituir placeholder por HistoryScreen             |

## Implementação

### 1. Hook de histórico

```ts
// src/features/history/useFastingHistory.ts
import { useMemo } from "react";
import { useTable } from "tinybase/ui-react";
import { calculateStreak } from "../../store/streak";
import type { SessionRow } from "../../store/schema";

export function useFastingHistory() {
  const sessions = useTable("sessions");
  const protocols = useTable("protocols");

  // Total de jejuns completos
  const totalFasts = useMemo(() => {
    return Object.values(sessions).filter((s: any) => s.status === "completed").length;
  }, [sessions]);

  // Streak atual
  const currentStreak = useMemo(() => {
    const byDay: Record<string, { date: string; metGoal: boolean }> = {};

    Object.values(sessions).forEach((s: any) => {
      if (s.status !== "completed") return;
      const date = new Date(s.startedAt).toISOString().split("T")[0];
      const pct = (s.actualDurationMs as number) / (s.targetDurationMs as number);
      byDay[date] = { date, metGoal: pct >= 1 };
    });

    const sorted = Object.values(byDay).sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );

    return calculateStreak(sorted);
  }, [sessions]);

  // Sessões por mês
  const sessionsByMonth = useMemo(() => {
    const grouped: Record<string, (SessionRow & { id: string })[]> = {};

    Object.entries(sessions).forEach(([id, s]: [string, any]) => {
      const d = new Date(s.startedAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push({ id, ...s } as SessionRow & { id: string });
    });

    return grouped;
  }, [sessions]);

  return { totalFasts, currentStreak, sessionsByMonth, protocols };
}
```

### 2. StatCard

```tsx
// src/features/history/StatCard.tsx
import { Box, Text, Card } from "../../theme/components";
import type { LucideIcon } from "lucide-react-native";

interface StatCardProps {
  icon: LucideIcon;
  iconColor?: string;
  iconBg?: string;
  label: string;
  value: string;
  suffix?: string;
}

export function StatCard({
  icon: Icon,
  iconColor = "#6063EE",
  iconBg = "iconBgIndigo",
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
```

### 3. MonthPillSelector

```tsx
// src/features/history/MonthPillSelector.tsx
import { ScrollView, Pressable } from "react-native";
import { Box, Text } from "../../theme/components";

const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

interface MonthPillSelectorProps {
  selectedMonth: string;
  onSelect: (month: string) => void;
  availableMonths: string[];
}

export function MonthPillSelector({
  selectedMonth,
  onSelect,
  availableMonths,
}: MonthPillSelectorProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8 }}
    >
      {availableMonths.map((monthKey) => {
        const monthIndex = parseInt(monthKey.split("-")[1], 10) - 1;
        const isSelected = monthKey === selectedMonth;

        return (
          <Pressable key={monthKey} onPress={() => onSelect(monthKey)}>
            <Box
              paddingHorizontal="m"
              paddingVertical="s"
              borderRadius="pill"
              backgroundColor={isSelected ? "brandPill" : "transparent"}
            >
              <Text
                variant="body"
                color={isSelected ? "white" : "textLabel"}
                fontWeight={isSelected ? "700" : "400"}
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
```

### 4. HistoryEntryCard

```tsx
// src/features/history/HistoryEntryCard.tsx
import { Box, Text } from "../../theme/components";
import { Check, X } from "lucide-react-native";

interface HistoryEntryCardProps {
  dayLabel: string;
  duration: string;
  protocolLabel: string;
  completionPct: number;
  status: "completed" | "interrupted";
}

export function HistoryEntryCard({
  dayLabel,
  duration,
  protocolLabel,
  completionPct,
  status,
}: HistoryEntryCardProps) {
  const isCompleted = status === "completed";

  return (
    <Box
      flexDirection="row"
      alignItems="center"
      backgroundColor="backgroundElevated"
      borderRadius="m"
      padding="m"
      gap="m"
    >
      {/* Ícone de status */}
      <Box
        width={44}
        height={44}
        borderRadius="pill"
        backgroundColor={isCompleted ? "successBg" : "dangerBg"}
        justifyContent="center"
        alignItems="center"
      >
        {isCompleted ? <Check size={22} color="#34D399" /> : <X size={22} color="#BA1A1A" />}
      </Box>

      {/* Coluna central */}
      <Box flex={1}>
        <Text variant="body" color="textPrimary">
          {dayLabel}
        </Text>
        <Text variant="body" color="textSecondary" marginTop="xxs">
          {duration}
        </Text>
      </Box>

      {/* Coluna direita */}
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
        <Text variant="statLabel" color={isCompleted ? "textMuted" : "danger"} marginTop="xs">
          {isCompleted ? `${completionPct}% da meta` : "Interrompido"}
        </Text>
      </Box>
    </Box>
  );
}
```

### 5. Seletor de Ano (Expo UI Picker)

Segundo a seção 9 do project.md, o seletor de ano usa Expo UI `Picker` porque é um componente nativo do sistema com comportamento já conhecido pelo usuário.

```tsx
// src/features/history/YearPicker.tsx
import { Host } from "@expo/ui/jetpack-compose";
import { Picker } from "@expo/ui/jetpack-compose/Picker";
import { Box, Text } from "../../theme/components";
import { Pressable } from "react-native";
import { useState } from "react";

interface YearPickerProps {
  selectedYear: string;
  availableYears: string[];
  onSelect: (year: string) => void;
}

export function YearPicker({ selectedYear, availableYears, onSelect }: YearPickerProps) {
  const [showPicker, setShowPicker] = useState(false);

  return (
    <Host style={{ flex: 1 }}>
      <Pressable onPress={() => setShowPicker(!showPicker)}>
        <Text variant="body" color="brandPrimary">
          {selectedYear}
        </Text>
      </Pressable>

      {showPicker && (
        <Picker
          selectedValue={selectedYear}
          onValueChange={(value: string) => {
            onSelect(value);
            setShowPicker(false);
          }}
        >
          {availableYears.map((year) => (
            <Picker.Item key={year} label={year} value={year} />
          ))}
        </Picker>
      )}
    </Host>
  );
}
```

**Nota:** O Picker nativo do Android aparece como um seletor estilo "spinner" ou dropdown, dependendo da configuração. O `Host` é obrigatório para todo componente Expo UI.

### 6. Tela principal

```tsx
// src/features/history/HistoryScreen.tsx
import { useState, useMemo } from "react";
import { FlatList, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Box, Text } from "../../theme/components";
import { StatCard } from "./StatCard";
import { MonthPillSelector } from "./MonthPillSelector";
import { HistoryEntryCard } from "./HistoryEntryCard";
import { YearPicker } from "./YearPicker";
import { useFastingHistory } from "./useFastingHistory";
import { ArrowLeft, Calendar, Flame } from "lucide-react-native";
import { useRouter } from "expo-router";
import Animated, { FadeIn } from "react-native-reanimated";

function formatDayLabel(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "Hoje";
  if (date.toDateString() === yesterday.toDateString()) return "Ontem";

  const months = [
    "Jan",
    "Fev",
    "Mar",
    "Abr",
    "Mai",
    "Jun",
    "Jul",
    "Ago",
    "Set",
    "Out",
    "Nov",
    "Dez",
  ];
  return `${date.getDate()} de ${months[date.getMonth()]}`;
}

function formatDuration(ms: number): string {
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}

export function HistoryScreen() {
  const router = useRouter();
  const { totalFasts, currentStreak, sessionsByMonth, protocols } = useFastingHistory();

  const sortedMonths = useMemo(
    () => Object.keys(sessionsByMonth).sort((a, b) => b.localeCompare(a)),
    [sessionsByMonth],
  );

  const [selectedMonth, setSelectedMonth] = useState(sortedMonths[0] || "");
  const [selectedYear, setSelectedYear] = useState(() => {
    const now = new Date();
    return String(now.getFullYear());
  });
  const monthSessions = sessionsByMonth[selectedMonth] || [];

  // Anos disponíveis (extraídos dos meses com sessões)
  const availableYears = useMemo(() => {
    const years = new Set<string>();
    Object.keys(sessionsByMonth).forEach((key) => {
      years.add(key.split("-")[0]);
    });
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [sessionsByMonth]);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Box flex={1} bg="mainBackground" paddingHorizontal="xl">
        {/* Cabeçalho */}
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
          <Text variant="screenTitle" style={{ fontSize: 28 }}>
            Histórico de Jejum
          </Text>
        </Box>

        {/* Stats */}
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

        {/* Seção "Neste Mês" */}
        <Box
          flexDirection="row"
          justifyContent="space-between"
          alignItems="center"
          marginBottom="m"
        >
          <Text variant="body" color="textPrimary" fontWeight="700">
            Neste Mês
          </Text>
          <YearPicker
            selectedYear={selectedYear}
            availableYears={availableYears}
            onSelect={setSelectedYear}
          />
        </Box>

        {/* Month Pills */}
        <Box marginBottom="l">
          <MonthPillSelector
            selectedMonth={selectedMonth}
            onSelect={setSelectedMonth}
            availableMonths={sortedMonths}
          />
        </Box>

        {/* Lista */}
        <FlatList
          data={monthSessions}
          keyExtractor={(item: any) => item.id}
          renderItem={({ item }: any) => {
            const protocol = protocols[item.protocolId] as any;
            const pct = Math.round((item.actualDurationMs / item.targetDurationMs) * 100);
            return (
              <Animated.View entering={FadeIn.duration(300)}>
                <Box marginBottom="m">
                  <HistoryEntryCard
                    dayLabel={formatDayLabel(new Date(item.startedAt).toISOString())}
                    duration={formatDuration(item.actualDurationMs)}
                    protocolLabel={protocol?.label || "16:8"}
                    completionPct={pct}
                    status={item.status}
                  />
                </Box>
              </Animated.View>
            );
          }}
          ListFooterComponent={
            <Pressable>
              <Box
                borderWidth={1}
                borderColor="cardBorderDefault"
                borderRadius="m"
                padding="m"
                alignItems="center"
              >
                <Text variant="body" color="textSecondary">
                  Carregar mais meses
                </Text>
              </Box>
            </Pressable>
          }
        />
      </Box>
    </SafeAreaView>
  );
}
```

### 6. Atualizar rota

```tsx
// app/historico.tsx
import { HistoryScreen } from "../src/features/history/HistoryScreen";

export default function History() {
  return <HistoryScreen />;
}
```

## Validação

```bash
npx expo start
# Navegar para /historico (via botão na Tela 2)
# Verificar:
# - Botão voltar + título "Histórico de Jejum"
# - StatCard "Total de Jejuns" com número correto
# - StatCard "Sequência Atual" com número + "dias"
# - MonthPillSelector com meses disponíveis
# - Lista mostra sessões do mês selecionado
# - Cards com ícone verde (completo) ou vermelho (interrompido)
# - Badge "16:8" translúcido
# - "% da meta" ou "Interrompido" conforme status
```

Checklist:

- [ ] Cabeçalho com botão voltar (ArrowLeft) + título
- [ ] StatCards: "Total de Jejuns" e "Sequência Atual"
- [ ] Labels dos StatCards em caixa normal (NÃO uppercase)
- [ ] MonthPillSelector: pill selecionada em `brandPill`, outras em `textLabel`
- [ ] HistoryEntryCard: ícone verde/vermelho, dia, duração, badge, status
- [ ] "Hoje" e "Ontem" usam texto relativo
- [ ] Botão "Carregar mais meses" na base
- [ ] FlatList renderiza sessões do mês filtrado
- [ ] Cada item entra com `FadeIn` animation
- [ ] Seletor de ano usa Expo UI Picker nativo do Android
- [ ] Picker aparece ao tocar no ano "2024"
- [ ] Anos disponíveis são extraídos dos meses com sessões

## Referências do project.md

- Seção 7.3 — Tela 3 completa (cabeçalho, stats, pills, lista, dados de exemplo)
- Seção 5 — Queries (sessionsByMonth, streak)
- Seção 9 — Expo UI: Picker (seletor de ano)

## Docs MCP (Context7)

```bash
# TinyBase: useTable, useRow para acessar dados
ctx7 docs /tinybase/docs "useTable useRow getRow protocols sessions"

# Reanimated: FadeIn para lista
ctx7 docs /react-native-reanimated/docs "FadeIn FlatList item animation entering"

# Expo UI: Picker nativo Android
ctx7 library @expo/ui
ctx7 docs /expo/docs "expo ui jetpack compose Picker native Android"
```

## Próximo passo

→ [09-animations-reanimated.md](09-animations-reanimated.md)
