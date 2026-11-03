import { useState } from "react";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTable } from "tinybase/ui-react";
import { Box, Text } from "../../theme/components";
import { Button } from "../../components/button";
import { Dock } from "../../components/dock";
import { TopBar } from "../../components/top-bar";
import { store } from "../../store/store";
import { CustomProtocolSheet } from "./custom-protocol-sheet";
import { ProtocolListItem } from "./protocol-list-item";
import { useProtocolSelection } from "./use-protocol-selection";

const CUSTOM_ID = "protocol-6";

export function ProtocolSelectionScreen() {
  const { selectedId, selectProtocol, startFast } = useProtocolSelection();
  const protocols = useTable("protocols");
  const [sheetVisible, setSheetVisible] = useState(false);
  const router = useRouter();

  const custom = protocols[CUSTOM_ID] as any;
  const customFast = (custom?.fastHours as number) || 16;
  const customEat = (custom?.eatHours as number) || 8;

  const handlePress = (id: string) => {
    if (id === CUSTOM_ID) {
      setSheetVisible(true);
    } else {
      selectProtocol(id);
    }
  };

  const handleSaveCustom = (fastHours: number, eatHours: number) => {
    store.setRow("protocols", CUSTOM_ID, {
      label: `${fastHours}:${eatHours}`,
      levelLabel: "CRIE O SEU",
      level: "personalizado",
      fastHours,
      eatHours,
      iconName: "SlidersHorizontal",
      accent: "muted",
    });
    setSheetVisible(false);
    selectProtocol(CUSTOM_ID);
  };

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
            {Object.keys(protocols).map((id) => {
              const p = protocols[id] as any;
              return (
                <ProtocolListItem
                  key={id}
                  id={id}
                  label={p.label}
                  levelLabel={p.levelLabel}
                  iconName={p.iconName}
                  accent={p.accent}
                  isCustom={id === CUSTOM_ID}
                  isSelected={selectedId === id}
                  onPress={handlePress}
                />
              );
            })}
          </Box>
        </ScrollView>
        <Dock divider>
          <Button
            label={`Selecionar ${(protocols[selectedId]?.label as string) ?? ""}`}
            onPress={startFast}
            block
          />
          <Button
            label="Consultar histórico"
            variant="ghost"
            onPress={() => router.push("/historico")}
            block
          />
        </Dock>
      </Box>

      <CustomProtocolSheet
        visible={sheetVisible}
        initialFastHours={customFast}
        initialEatHours={customEat}
        onDismiss={() => setSheetVisible(false)}
        onSave={handleSaveCustom}
      />
    </SafeAreaView>
  );
}
