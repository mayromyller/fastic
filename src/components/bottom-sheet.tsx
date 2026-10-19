import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Box, Text } from '../theme/components';
import { palette } from '../theme/theme';
import { duration, timing } from '../theme/motion';

interface BottomSheetProps {
  visible: boolean;
  onDismiss: () => void;
  title: string;
  caption?: string;
  children: ReactNode;
}

const OFFSCREEN = 600;

// Folha inferior sobre véu preto 55%: sobe em 420ms, véu entra em 240ms.
export function BottomSheet({ visible, onDismiss, title, caption, children }: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);
  const progress = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      progress.value = withTiming(1, timing(duration.slow));
    } else if (mounted) {
      progress.value = withTiming(0, timing(duration.base), (finished) => {
        if (finished) runOnJS(setMounted)(false);
      });
    }
  }, [visible]);

  const scrimStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.value) * OFFSCREEN }],
  }));

  return (
    <Modal visible={mounted} transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={onDismiss}>
      <Box flex={1} justifyContent="flex-end">
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: palette.scrim }, scrimStyle]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} accessibilityLabel="Fechar" />
        </Animated.View>
        <Animated.View style={sheetStyle}>
          <Box
            backgroundColor="surface"
            borderTopLeftRadius="lg"
            borderTopRightRadius="lg"
            paddingTop="s2"
            paddingHorizontal="s5"
            style={{ paddingBottom: 24 + insets.bottom }}
          >
            <Box width={36} height={4} borderRadius="full" backgroundColor="lineStrong" alignSelf="center" marginBottom="s5" />
            <Text variant="title">{title}</Text>
            {caption && <Text variant="caption" marginTop="s1" marginBottom="s2">{caption}</Text>}
            {children}
          </Box>
        </Animated.View>
      </Box>
    </Modal>
  );
}
