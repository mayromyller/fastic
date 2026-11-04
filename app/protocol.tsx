import { Redirect } from "expo-router";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CustomProtocolSheet } from "@/components/screens/protocol-selection/custom-protocol-sheet";
import { ProtocolListItem } from "@/components/screens/protocol-selection/protocol-list-item";
import { Button } from "@/components/ui/button";
import { Dock } from "@/components/ui/dock";
import { TopBar } from "@/components/ui/top-bar";
import { useProtocolSelectionViewModel } from "@/features/protocols/use-protocol-selection-view-model";
import { Box, Text } from "@/theme/components";

export default function ProtocolSelectionScreen() {
  const vm = useProtocolSelectionViewModel();

  if (vm.activeFastRoute) return <Redirect href={vm.activeFastRoute} />;

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
      <Box flex={1} backgroundColor="ground">
        <TopBar title="Protocolo" onBack={vm.goBack} />
        <ScrollView
          contentContainerStyle={{ paddingTop: 8, paddingHorizontal: 20, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        >
          <Text variant="title" accessibilityRole="header">
            Qual jejum hoje?
          </Text>
          <Text variant="body" color="inkMuted" marginTop="s1">
            {vm.hint}
          </Text>
          <Box gap="s2" marginTop="s8">
            {vm.items.map((item) => (
              <ProtocolListItem key={item.id} {...item} onPress={vm.pressProtocol} />
            ))}
          </Box>
        </ScrollView>
        <Dock divider>
          <Button label={vm.selectLabel} onPress={vm.openPreparation} block />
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
