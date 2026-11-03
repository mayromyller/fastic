# Etapa 04 — Navegação Expo Router

## Objetivo

Configurar o Expo Router com Stack raiz (header oculto), ThemeProvider do Restyle, Provider do TinyBase, e as 3 rotas do app. Garantir que o store é inicializado antes de renderizar as telas.

## Pré-requisitos

- [ ] Etapa 02 concluída → `02-theme-restyle.md`
- [ ] Etapa 03 concluída → `03-store-tinybase.md`

## Arquivos a criar/modificar

| Arquivo               | Ação  | Descrição                                                  |
| --------------------- | ----- | ---------------------------------------------------------- |
| `app/_layout.tsx`     | Criar | Stack raiz + ThemeProvider + TinyBase Provider + initStore |
| `app/index.tsx`       | Criar | Rota "/" → placeholder da Tela 1                           |
| `app/jejum-ativo.tsx` | Criar | Rota "/jejum-ativo" → placeholder da Tela 2                |
| `app/historico.tsx`   | Criar | Rota "/historico" → placeholder da Tela 3                  |

## Implementação

### 1. Layout raiz

```tsx
// app/_layout.tsx
import { Stack } from "expo-router";
import { ThemeProvider } from "@shopify/restyle";
import { Provider } from "tinybase/ui-react";
import { store, initStore } from "../src/store/store";
import theme from "../src/theme/theme";
import { useCustomFonts } from "../src/theme/fonts";
import { useEffect, useState } from "react";
import { Box } from "../src/theme/components";
import { ActivityIndicator } from "react-native";

export default function RootLayout() {
  const { loaded: fontsLoaded } = useCustomFonts();
  const [storeReady, setStoreReady] = useState(false);

  useEffect(() => {
    initStore().then(() => setStoreReady(true));
  }, []);

  if (!fontsLoaded || !storeReady) {
    return (
      <Box flex={1} bg="mainBackground" justifyContent="center" alignItems="center">
        <ActivityIndicator color="#6063EE" />
      </Box>
    );
  }

  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <Stack screenOptions={{ headerShown: false }} />
      </ThemeProvider>
    </Provider>
  );
}
```

### 2. Rotas placeholder

```tsx
// app/index.tsx
import { Box, Text } from "../src/theme/components";

export default function ProtocolSelection() {
  return (
    <Box flex={1} bg="mainBackground" padding="xl" justifyContent="center">
      <Text variant="screenTitle">Escolha um jejum</Text>
      <Text variant="screenSubtitle" marginTop="xs">
        Tela 1 — Em implementação
      </Text>
    </Box>
  );
}
```

```tsx
// app/jejum-ativo.tsx
import { Box, Text } from "../src/theme/components";
import { useLocalSearchParams } from "expo-router";

export default function ActiveFast() {
  const { protocolId } = useLocalSearchParams<{ protocolId: string }>();

  return (
    <Box flex={1} bg="mainBackground" justifyContent="center" alignItems="center">
      <Text variant="screenTitle">Próximo Jejum</Text>
      <Text variant="body" marginTop="s">
        Protocolo: {protocolId}
      </Text>
    </Box>
  );
}
```

```tsx
// app/historico.tsx
import { Box, Text } from "../src/theme/components";

export default function History() {
  return (
    <Box flex={1} bg="mainBackground" padding="xl" justifyContent="center">
      <Text variant="screenTitle">Histórico de Jejum</Text>
      <Text variant="body" marginTop="s">
        Tela 3 — Em implementação
      </Text>
    </Box>
  );
}
```

## Validação

```bash
npx expo start
# Navegar entre as 3 rotas
# Verificar:
# - Fundo escuro em todas as telas (ThemeProvider funcionando)
# - Header nativo oculto
# - Textos renderizam com fontes do tema
# - Store carrega antes de renderizar (loading spinner visível brevemente)
```

Checklist:

- [ ] Rota `/` renderiza placeholder Tela 1
- [ ] Rota `/jejum-ativo` lê `protocolId` via params
- [ ] Rota `/historico` renderiza placeholder Tela 3
- [ ] `headerShown: false` em todas as rotas
- [ ] Loading spinner aparece enquanto store carrega
- [ ] `ThemeProvider` envolve todas as telas
- [ ] `Provider` do TinyBase disponibiliza store em todas as rotas

## Referências do project.md

- Seção 6 — Navegação (Expo Router)
- Seção 3 — Arquitetura de pastas

## Docs MCP (Context7)

```bash
# Expo Router: Stack, rotas, params
ctx7 library expo-router
ctx7 docs /expo/docs "expo-router stack layout headerShown useLocalSearchParams"

# TinyBase: Provider/ui-react
ctx7 docs /tinybase/docs "Provider ui-react useCreateStore hooks"
```

## Próximo passo

→ [05-shared-components.md](05-shared-components.md)
