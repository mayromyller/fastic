import { ThemeProvider } from "@shopify/restyle";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { LucideProvider } from "lucide-react-native";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { BrandLogo } from "@/components/ui/brand-logo";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { ResumeActiveFast } from "@/components/ui/resume-active-fast";
import { RepositoryProvider } from "@/infra/repositories/repository-provider";
import { initStore, store } from "@/store/store";
import { useCustomFonts } from "@/theme/fonts";
import { screenAnimation } from "@/theme/motion";
import theme, { palette } from "@/theme/theme";

// Ao abrir direto no jejum (deep link da notificação), a escolha de protocolo fica embaixo no stack.
export const unstable_settings = { initialRouteName: "index" };

export default function RootLayout() {
  const { loaded: fontsLoaded } = useCustomFonts();
  const [storeReady, setStoreReady] = useState(false);
  const reduceMotion = useReducedMotion();
  const drillDown = reduceMotion ? screenAnimation.reduced : screenAnimation.drillDown;
  const context = reduceMotion ? screenAnimation.reduced : screenAnimation.context;

  useEffect(() => {
    initStore()
      .then(() => setStoreReady(true))
      .catch((error) => console.error("Não foi possível abrir o banco de dados.", error));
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
        <LoadingSpinner />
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
                animation: drillDown,
              }}
            >
              <Stack.Screen name="index" options={{ animation: context }} />
              <Stack.Screen name="welcome" options={{ animation: context }} />
              {/* Mesmo id: o link da notificação volta para o jejum já aberto em vez de empilhar outro. */}
              <Stack.Screen
                name="active-fast"
                options={{ animation: context }}
                dangerouslySingular={(_, params) => params?.protocolId as string | undefined}
              />
            </Stack>
          </LucideProvider>
        </ThemeProvider>
      </RepositoryProvider>
    </View>
  );
}
