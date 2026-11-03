import { ThemeProvider } from "@shopify/restyle";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { LucideProvider } from "lucide-react-native";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Provider } from "tinybase/ui-react";
import { BrandLogo } from "../src/components/brand-logo";
import { useResumeActiveFast } from "../src/features/active-fast/use-resume-active-fast";
import { requestNotificationPermission } from "../src/services/notificationService";
import { initStore, store } from "../src/store/store";
import { useCustomFonts } from "../src/theme/fonts";
import theme, { palette } from "../src/theme/theme";

// Ao abrir direto no jejum (deep link da notificação), a escolha de protocolo fica embaixo no stack.
export const unstable_settings = { initialRouteName: "index" };

export default function RootLayout() {
  const { loaded: fontsLoaded } = useCustomFonts();
  const [storeReady, setStoreReady] = useState(false);

  useEffect(() => {
    initStore().then(() => setStoreReady(true));
    requestNotificationPermission();
  }, []);

  useResumeActiveFast(fontsLoaded && storeReady);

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
      <Provider store={store}>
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
      </Provider>
    </View>
  );
}
