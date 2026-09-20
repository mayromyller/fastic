import { useState, useCallback, useRef } from 'react';
import { Pressable, Modal, FlatList } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { Box, Text } from '../../theme/components';
import { ChevronDown } from 'lucide-react-native';

interface YearPickerProps {
  selectedYear: string;
  availableYears: string[];
  onSelect: (year: string) => void;
}

export function YearPicker({ selectedYear, availableYears, onSelect }: YearPickerProps) {
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const triggerRef = useRef<any>(null);

  const handleOpen = useCallback(() => {
    triggerRef.current?.measureInWindow((x: number, y: number, width: number, height: number) => {
      setPos({ x, y, width, height });
      setVisible(true);
    });
  }, []);

  const handleSelect = useCallback(
    (year: string) => {
      onSelect(year);
      setVisible(false);
    },
    [onSelect]
  );

  return (
    <>
      <Pressable ref={triggerRef} onPress={handleOpen}>
        <Box
          flexDirection="row"
          alignItems="center"
          backgroundColor="backgroundElevated"
          paddingHorizontal="m"
          paddingVertical="s"
          borderRadius="pill"
          borderWidth={1}
          borderColor="cardBorderDefault"
          gap="xs"
        >
          <Text variant="body" color="brandPrimary" fontWeight="700">
            {selectedYear}
          </Text>
          <ChevronDown size={14} color="#6063EE" />
        </Box>
      </Pressable>

      <Modal
        visible={visible}
        transparent
        animationType="none"
        onRequestClose={() => setVisible(false)}
        statusBarTranslucent
      >
        <Pressable
          style={{ flex: 1 }}
          onPress={() => setVisible(false)}
        >
          <Animated.View
            entering={FadeIn.duration(120)}
            exiting={FadeOut.duration(80)}
            style={{
              position: 'absolute',
              top: pos.y + pos.height + 4,
              right: 24,
              backgroundColor: '#1A1C29',
              borderRadius: 14,
              paddingVertical: 4,
              minWidth: 100,
              maxHeight: 260,
              borderWidth: 1,
              borderColor: '#33364D',
              elevation: 16,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.4,
              shadowRadius: 12,
            }}
          >
            <FlatList
              data={availableYears}
              keyExtractor={(item) => item}
              renderItem={({ item }) => {
                const isSelected = item === selectedYear;
                return (
                  <Pressable
                    onPress={() => handleSelect(item)}
                    style={({ pressed }) => ({
                      paddingVertical: 12,
                      paddingHorizontal: 16,
                      backgroundColor: pressed
                        ? 'rgba(96,99,238,0.12)'
                        : isSelected
                        ? 'rgba(96,99,238,0.06)'
                        : 'transparent',
                    })}
                  >
                    <Text
                      variant="body"
                      color={isSelected ? 'brandPrimary' : 'textPrimary'}
                      fontWeight={isSelected ? '700' : '400'}
                    >
                      {item}
                    </Text>
                  </Pressable>
                );
              }}
            />
          </Animated.View>
        </Pressable>
      </Modal>
    </>
  );
}
