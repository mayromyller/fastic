import { Modal, Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { Box, Text } from "@/theme/components";
import { palette } from "@/theme/theme";
import { duration } from "@/theme/motion";
import { Button } from "./button";

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}

// Diálogo de confirmação sobre véu preto 55%.
export function ConfirmDialog({
  visible,
  title,
  message,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onCancel}
    >
      <Animated.View
        entering={FadeIn.duration(duration.base)}
        exiting={FadeOut.duration(duration.fast)}
        style={[
          StyleSheet.absoluteFill,
          styles.scrim,
          { paddingTop: insets.top, paddingBottom: insets.bottom },
        ]}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onCancel}
          accessibilityLabel={cancelLabel}
        />
        <Box
          width="100%"
          maxWidth={340}
          backgroundColor="surface"
          borderRadius="lg"
          padding="s6"
          accessibilityRole="alert"
        >
          <Text variant="title">{title}</Text>
          <Text variant="body" color="inkMuted" marginTop="s2" marginBottom="s6">
            {message}
          </Text>
          <Box flexDirection="row" gap="s2">
            <Box flex={1}>
              <Button label={cancelLabel} variant="secondary" onPress={onCancel} block />
            </Box>
            <Box flex={1}>
              <Button label={confirmLabel} variant="danger" onPress={onConfirm} block />
            </Box>
          </Box>
        </Box>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    backgroundColor: palette.scrim,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});
