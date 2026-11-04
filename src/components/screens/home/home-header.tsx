import { Image, Pressable } from "react-native";
import { Settings } from "lucide-react-native";
import { Box, Text } from "@/theme/components";
import { palette } from "@/theme/theme";

interface HomeHeaderProps {
  greeting: string;
  onOpenPreferences: () => void;
}

export function HomeHeader({ greeting, onOpenPreferences }: HomeHeaderProps) {
  return (
    <Box
      flexDirection="row"
      alignItems="center"
      gap="s3"
      style={{ marginTop: -8, marginBottom: 4 }}
    >
      <Image
        source={require("@/assets/images/mascot/mascot-waving.png")}
        accessibilityLabel="Mascote do Fastic acenando"
        style={{ width: 72, height: 72, marginLeft: -8 }}
      />
      <Box flex={1} gap="s0">
        <Text variant="eyebrow">Bem-vindo(a)</Text>
        <Text variant="title">{greeting}</Text>
      </Box>
      <Pressable
        onPress={onOpenPreferences}
        accessibilityRole="button"
        accessibilityLabel="Preferências"
      >
        <Box
          width={48}
          height={48}
          borderRadius="md"
          borderWidth={1.5}
          borderColor="lineStrong"
          backgroundColor="surface"
          alignItems="center"
          justifyContent="center"
        >
          <Settings size={24} color={palette.ink} strokeWidth={1.75} />
        </Box>
      </Pressable>
    </Box>
  );
}
