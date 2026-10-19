import { FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Box, Text } from '../../theme/components';
import { ProtocolCard } from './protocol-list-item';
import { useProtocolSelection } from './use-protocol-selection';
import { useTable } from 'tinybase/ui-react';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { PrimaryButton } from '../../components/PrimaryButton';
import { Play, History } from 'lucide-react-native';
import { useState } from 'react';
import { CustomProtocolSheet } from './custom-protocol-sheet';
import { store } from '../../store/store';
import { useRouter } from 'expo-router';

export function ProtocolSelectionScreen() {
  const { selectedId, selectProtocol, startFast } = useProtocolSelection();
  const protocols = useTable('protocols');
  const [sheetVisible, setSheetVisible] = useState(false);
  const router = useRouter();

  const protocolIds = Object.keys(protocols);

  const handlePress = (id: string) => {
    if (id === 'protocol-6') {
      setSheetVisible(true);
    } else {
      selectProtocol(id);
    }
  };

  const handleSaveCustom = (fastHours: number, eatHours: number) => {
    store.setRow('protocols', 'protocol-6', {
      label: `${fastHours}:${eatHours}`,
      levelLabel: 'CRIE O SEU',
      level: 'personalizado',
      fastHours,
      eatHours,
      iconName: 'SlidersHorizontal',
      accent: 'muted',
    });
    setSheetVisible(false);
    selectProtocol('protocol-6');
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Box flex={1} bg="mainBackground" paddingHorizontal="xl">
        <FlatList
          data={protocolIds}
          numColumns={2}
          keyExtractor={(id) => id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.columnWrapper}
          ListHeaderComponent={
            <>
              <Text variant="screenTitle" marginTop="xl" textAlign="center">Escolha um jejum</Text>
              <Text variant="screenSubtitle" marginTop="xs" marginBottom="xl" textAlign="center">
                Selecione a janela de jejum que melhor se adapta à sua rotina hoje.
              </Text>
            </>
          }
          ListFooterComponent={
            <Box marginTop="xl" gap="m" marginBottom="xl">
              <PrimaryButton
                label="Começar Jejum"
                icon={Play}
                onPress={startFast}
              />
              <PrimaryButton
                label="Consultar Histórico"
                icon={History}
                onPress={() => router.push('/historico')}
                variant="secondary"
              />
            </Box>
          }
          renderItem={({ item: id, index }) => {
            const p = protocols[id] as any;
            return (
              <Animated.View
                entering={FadeInDown.delay(index * 40).duration(400)}
                style={styles.cardContainer}
              >
                <ProtocolCard
                  id={id}
                  label={p.label}
                  levelLabel={p.levelLabel}
                  iconName={p.iconName}
                  accent={p.accent}
                  isSelected={selectedId === id}
                  onPress={handlePress}
                />
              </Animated.View>
            );
          }}
        />
      </Box>

      <CustomProtocolSheet
        visible={sheetVisible}
        onDismiss={() => setSheetVisible(false)}
        onSave={handleSaveCustom}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingTop: 8,
    paddingBottom: 24,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  cardContainer: {
    flex: 1,
    maxWidth: '48%',
  },
});
