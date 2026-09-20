import { Modal, TouchableOpacity, View, StyleSheet, Pressable } from 'react-native';
import { Text } from '../../theme/components';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useState } from 'react';

interface CustomProtocolSheetProps {
  visible: boolean;
  onDismiss: () => void;
  onSave: (fastHours: number, eatHours: number) => void;
}

export function CustomProtocolSheet({ visible, onDismiss, onSave }: CustomProtocolSheetProps) {
  const [fastHours, setFastHours] = useState(16);
  const [eatHours, setEatHours] = useState(8);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onDismiss}>
      <Pressable style={styles.overlay} onPress={onDismiss}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <Text variant="screenTitle" style={{ fontSize: 24, color: '#0F111A' }}>Jejum Personalizado</Text>
          <Text variant="body" style={{ color: '#33364D' }}>Defina as horas de jejum e alimentação.</Text>

          <View style={styles.row}>
            <Text variant="body" style={{ color: '#33364D' }}>Horas de Jejum</Text>
            <View style={styles.stepper}>
              <TouchableOpacity onPress={() => setFastHours(Math.max(1, fastHours - 1))} activeOpacity={0.6} style={styles.button}>
                <Text style={styles.buttonText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.value}>{fastHours}</Text>
              <TouchableOpacity onPress={() => setFastHours(fastHours + 1)} activeOpacity={0.6} style={styles.button}>
                <Text style={styles.buttonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.row}>
            <Text variant="body" style={{ color: '#33364D' }}>Horas de Alimentação</Text>
            <View style={styles.stepper}>
              <TouchableOpacity onPress={() => setEatHours(Math.max(1, eatHours - 1))} activeOpacity={0.6} style={styles.button}>
                <Text style={styles.buttonText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.value}>{eatHours}</Text>
              <TouchableOpacity onPress={() => setEatHours(Math.min(23, eatHours + 1))} activeOpacity={0.6} style={styles.button}>
                <Text style={styles.buttonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <PrimaryButton
            label="Salvar Protocolo"
            onPress={() => onSave(fastHours, eatHours)}
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    gap: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  button: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#2B2E42',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  value: {
    width: 48,
    textAlign: 'center',
    fontSize: 36,
    fontWeight: '800',
    color: '#0F111A',
  },
});
