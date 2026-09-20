import { ThemeProvider } from '@shopify/restyle';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LucideProvider } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Provider } from 'tinybase/ui-react';
import { requestNotificationPermission } from '../src/services/notificationService';
import { initStore, store } from '../src/store/store';
import { useCustomFonts } from '../src/theme/fonts';
import theme from '../src/theme/theme';

export default function RootLayout() {
  const { loaded: fontsLoaded } = useCustomFonts();
  const [storeReady, setStoreReady] = useState(false);

  useEffect(() => {
    initStore().then(() => setStoreReady(true));
    requestNotificationPermission();

  }, []);

  if (!fontsLoaded || !storeReady) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0F111A', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color="#6063EE" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#0F111A' }}>
      <Provider store={store}>
        <StatusBar style={'light'} animated  />
        <ThemeProvider theme={theme}>
          <LucideProvider color="#FFFFFF" size={24} strokeWidth={2}>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: '#0F111A' },
              }}
            />
          </LucideProvider>
        </ThemeProvider>
      </Provider>
    </View>
  );
}
