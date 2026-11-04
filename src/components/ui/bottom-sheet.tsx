import { useEffect, useRef, useState, type ReactNode } from "react";
import { useWindowDimensions } from "react-native";
import { Host, RNHostView } from "@expo/ui";
import { Column, ModalBottomSheet, type ModalBottomSheetRef } from "@expo/ui/jetpack-compose";
import { padding } from "@expo/ui/jetpack-compose/modifiers";
import { Box, Text } from "@/theme/components";
import { palette } from "@/theme/theme";

interface BottomSheetProps {
  visible: boolean;
  onDismiss: () => void;
  title: string;
  caption?: string;
  children: ReactNode;
}

const SIDE_PADDING = 20;

// Folha inferior nativa (ModalBottomSheet do Material 3, o mesmo do BottomSheet universal do @expo/ui):
// arraste, véu, toque fora e voltar do Android vêm da plataforma. Usa o componente do Compose direto
// porque o universal, no SDK 57, não aceita tema claro nem as cores de fundo e do véu.
export function BottomSheet({ visible, onDismiss, title, caption, children }: BottomSheetProps) {
  const sheetRef = useRef<ModalBottomSheetRef>(null);
  const [mounted, setMounted] = useState(visible);
  const { width } = useWindowDimensions();

  // Fechar por estado (ex.: depois de salvar) anima a saída antes de desmontar.
  useEffect(() => {
    if (visible) {
      setMounted(true);
      return;
    }
    let cancelled = false;
    sheetRef.current?.hide().then(() => {
      if (!cancelled) setMounted(false);
    });
    return () => {
      cancelled = true;
    };
  }, [visible]);

  if (!mounted) return null;

  return (
    <Host colorScheme="light" style={{ position: "absolute" }} pointerEvents="none">
      <ModalBottomSheet
        ref={sheetRef}
        onDismissRequest={onDismiss}
        skipPartiallyExpanded
        containerColor={palette.surface}
        scrimColor={palette.scrim}
      >
        <ModalBottomSheet.DragHandle>
          <RNHostView matchContents>
            <Box width={width} height={32} alignItems="center" style={{ paddingTop: 9 }}>
              <Box width={36} height={4} borderRadius="full" backgroundColor="lineStrong" />
            </Box>
          </RNHostView>
        </ModalBottomSheet.DragHandle>
        <Column modifiers={[padding(SIDE_PADDING, 0, SIDE_PADDING, 0)]}>
          <RNHostView matchContents>
            {/* Com matchContents o RN mede pelo conteúdo: a largura fixa faz as linhas ocuparem a folha toda. */}
            <Box width={width - SIDE_PADDING * 2} paddingBottom="s6">
              <Text variant="title">{title}</Text>
              {caption && (
                <Text variant="caption" marginTop="s1" marginBottom="s2">
                  {caption}
                </Text>
              )}
              {children}
            </Box>
          </RNHostView>
        </Column>
      </ModalBottomSheet>
    </Host>
  );
}
