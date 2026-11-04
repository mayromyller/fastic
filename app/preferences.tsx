import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { InfoRow } from "@/components/screens/preferences/info-row";
import { OptionCard } from "@/components/screens/preferences/option-card";
import { PreferenceSection } from "@/components/screens/preferences/preference-section";
import { ReminderTimeRow } from "@/components/screens/preferences/reminder-time-row";
import { ToggleRow } from "@/components/screens/preferences/toggle-row";
import { TextField } from "@/components/ui/text-field";
import { TopBar } from "@/components/ui/top-bar";
import { usePreferencesViewModel } from "@/features/settings/use-preferences-view-model";
import { Box, Text } from "@/theme/components";

const COLUMNS = 3;

export default function PreferencesScreen() {
  const vm = usePreferencesViewModel();
  const rows = [
    vm.protocolOptions.slice(0, COLUMNS),
    vm.protocolOptions.slice(COLUMNS, COLUMNS * 2),
  ];

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
      <Box flex={1} backgroundColor="ground">
        <TopBar title="Preferências" onBack={vm.goBack} />
        <ScrollView
          contentContainerStyle={{ paddingTop: 12, paddingHorizontal: 20, paddingBottom: 8 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <PreferenceSection title="Perfil">
            <Text variant="barTitle" marginTop="s4" marginBottom="s2">
              Como você quer ser chamado?
            </Text>
            <TextField
              value={vm.name}
              onChangeText={vm.setName}
              onBlur={vm.commitName}
              onSubmitEditing={vm.commitName}
              maxLength={vm.maxNameLength}
              autoCapitalize="words"
              returnKeyType="done"
              accessibilityLabel="Como você quer ser chamado?"
            />
            {vm.nameError && (
              <Text variant="caption" color="danger" marginTop="s2">
                {vm.nameError}
              </Text>
            )}
          </PreferenceSection>

          <PreferenceSection title="Jejum">
            <Text variant="barTitle" marginTop="s4">
              Protocolo padrão
            </Text>
            <Text variant="body" fontSize={15} lineHeight={20} color="inkMuted" marginTop="s1">
              Já vem selecionado quando você abre o app.
            </Text>
            <Box
              gap="s2"
              marginTop="s3"
              paddingBottom="s5"
              borderBottomWidth={1}
              borderBottomColor="line"
            >
              {rows.map((row) => (
                <Box key={row[0]?.id} flexDirection="row" gap="s2">
                  {row.map((option) => (
                    <OptionCard
                      key={option.id}
                      title={option.label}
                      caption={option.level}
                      selected={option.isSelected}
                      onPress={() => vm.selectProtocol(option.id)}
                    />
                  ))}
                  {row.length < COLUMNS && <Box flex={COLUMNS - row.length} />}
                </Box>
              ))}
            </Box>
            <ToggleRow
              title="Frases durante o jejum"
              caption="Banner com a fase do jejum e dicas, com o mascote."
              value={vm.showFastingTips}
              onChange={vm.setShowFastingTips}
            />
            <ToggleRow
              title="Avisar ao atingir a meta"
              caption="Notificação quando o tempo do protocolo terminar."
              value={vm.notifyOnGoal}
              onChange={vm.setNotifyOnGoal}
            />
            <ToggleRow
              title="Lembrete para começar"
              caption={vm.reminderCaption}
              value={vm.reminderEnabled}
              onChange={vm.setReminderEnabled}
            />
            {vm.reminderEnabled && (
              <ReminderTimeRow
                time={vm.reminderTime}
                onEarlier={vm.reminderEarlier}
                onLater={vm.reminderLater}
              />
            )}
          </PreferenceSection>

          <PreferenceSection title="Calendário">
            <Text variant="barTitle" marginTop="s4" marginBottom="s3">
              A semana começa em
            </Text>
            <Box flexDirection="row" gap="s2">
              <OptionCard
                title="Domingo"
                selected={vm.weekStartsOn === "sunday"}
                onPress={() => vm.selectWeekStart("sunday")}
              />
              <OptionCard
                title="Segunda"
                selected={vm.weekStartsOn === "monday"}
                onPress={() => vm.selectWeekStart("monday")}
              />
            </Box>
          </PreferenceSection>

          <PreferenceSection title="Sobre">
            <Box marginTop="s1">
              <InfoRow label="Seus dados" value="Só neste aparelho" />
              <InfoRow label="Versão" value={vm.appVersion} />
            </Box>
          </PreferenceSection>
        </ScrollView>
      </Box>
    </SafeAreaView>
  );
}
