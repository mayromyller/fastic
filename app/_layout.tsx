import { ThemeProvider } from "@shopify/restyle";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { LucideProvider } from "lucide-react-native";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { BrandLogo } from "@/components/ui/brand-logo";
import { ResumeActiveFast } from "@/components/ui/resume-active-fast";
import { RepositoryProvider } from "@/infra/repositories/repository-provider";
import { requestNotificationPermission } from "@/services/notificationService";
import { initStore, store } from "@/store/store";
import { useCustomFonts } from "@/theme/fonts";
import theme, { palette } from "@/theme/theme";

// Ao abrir direto no jejum (deep link da notificação), a escolha de protocolo fica embaixo no stack.
export const unstable_settings = { initialRouteName: "index" };

export default function RootLayout() {
  const { loaded: fontsLoaded } = useCustomFonts();
  const [storeReady, setStoreReady] = useState(false);

  useEffect(() => {
    initStore()
      .then(() => setStoreReady(true))
      .catch((error) => console.error("Não foi possível abrir o banco de dados.", error));
    requestNotificationPermission();
  }, []);

  // Carregamento: continua o splash nativo laranja com o lockup branco.
  if (!fontsLoaded || !storeReady) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: palette.orange,
          justifyContent: "center",
          alignItems: "center",
          gap: 48,
        }}
      >
        <StatusBar style="light" />
        <BrandLogo variant="white" height={44} />
        <ActivityIndicator color={palette.onOrange} size="large" accessibilityLabel="Carregando" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: palette.ground }}>
      <RepositoryProvider store={store}>
        <ResumeActiveFast />
        <StatusBar style="dark" animated />
        <ThemeProvider theme={theme}>
          <LucideProvider color={palette.ink} size={24} strokeWidth={1.75}>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: palette.ground },
              }}
            >
              {/* Mesmo id: o link da notificação volta para o jejum já aberto em vez de empilhar outro. */}
              <Stack.Screen
                name="jejum-ativo"
                dangerouslySingular={(_, params) => params?.protocolId as string | undefined}
              />
            </Stack>
          </LucideProvider>
        </ThemeProvider>
      </RepositoryProvider>
    </View>
  );
}
