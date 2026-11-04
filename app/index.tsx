import { Redirect } from "expo-router";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CustomProtocolSheet } from "@/components/screens/protocol-selection/custom-protocol-sheet";
import { ProtocolListItem } from "@/components/screens/protocol-selection/protocol-list-item";
import { Button } from "@/components/ui/button";
import { Dock } from "@/components/ui/dock";
import { TopBar } from "@/components/ui/top-bar";
import { useProtocolSelectionViewModel } from "@/features/protocols/use-protocol-selection-view-model";
import { useWelcomeGate } from "@/features/settings/use-welcome-gate";
import { Box, Text } from "@/theme/components";

export default function ProtocolSelectionScreen() {
  const vm = useProtocolSelectionViewModel();
  const welcomeRoute = useWelcomeGate();

  if (welcomeRoute) return <Redirect href={welcomeRoute} />;

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
      <Box flex={1} backgroundColor="ground">
        <TopBar logo />
        <ScrollView
          contentContainerStyle={{ paddingTop: 16, paddingHorizontal: 20, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        >
          <Text variant="titleXl" accessibilityRole="header">
            Qual jejum hoje?
          </Text>
          <Box gap="s2" marginTop="s8">
            {vm.items.map((item) => (
              <ProtocolListItem key={item.id} {...item} onPress={vm.pressProtocol} />
            ))}
          </Box>
        </ScrollView>
        <Dock divider>
          <Button label={vm.selectLabel} onPress={vm.startFast} block />
          <Button label="Consultar histórico" variant="ghost" onPress={vm.openHistory} block />
        </Dock>
      </Box>

      <CustomProtocolSheet
        visible={vm.customSheet.visible}
        initialFastHours={vm.customSheet.initialFastHours}
        initialEatHours={vm.customSheet.initialEatHours}
        onDismiss={vm.customSheet.close}
        onSave={vm.customSheet.save}
      />
    </SafeAreaView>
  );
}
