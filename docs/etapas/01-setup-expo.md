# Etapa 01 — Setup Expo + Dependências

## Objetivo

Criar o projeto Expo em TypeScript com todas as dependências instaladas e configuradas corretamente (babel, tsconfig, expo-router).

## Pré-requisitos

Nenhuma etapa anterior. Esta é a primeira etapa.

## Arquivos a criar/modificar

| Arquivo                  | Ação      | Descrição                                                     |
| ------------------------ | --------- | ------------------------------------------------------------- |
| `fastic/`                | Criar     | Projeto Expo via `create-expo-app`                            |
| `fastic/babel.config.js` | Modificar | Adicionar `react-native-reanimated/plugin` como último plugin |
| `fastic/tsconfig.json`   | Verificar | `strict: true` habilitado                                     |
| `fastic/app.json`        | Verificar | Configuração Android, statusBar light, edge-to-edge           |

## Implementação

### 1. Criar projeto

```bash
cd /home/mmdev/Documentos/projects/fastic
npx create-expo-app@latest fastic --template blank-typescript
cd fastic
```

### 2. Instalar dependências nativas (expo install para compatibilidade)

```bash
npx expo install expo-router expo-sqlite react-native-svg react-native-safe-area-context react-native-screens
npx expo install react-native-reanimated react-native-worklets
npx expo install @expo/ui
npx expo install expo-font @expo-google-fonts/plus-jakarta-sans @expo-google-fonts/hanken-grotesk
```

### 3. Instalar dependências JS (bun)

```bash
bun add @shopify/restyle tinybase lucide-react-native
```

### 4. Configurar babel.config.js

```js
// babel.config.js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: ["react-native-reanimated/plugin"], // MUST be last
  };
};
```

### 5. Configurar app.json

```json
{
  "expo": {
    "name": "fastic",
    "slug": "fastic",
    "version": "1.0.0",
    "orientation": "portrait",
    "scheme": "fastic",
    "platforms": ["android"],
    "android": {
      "adaptiveIcon": {
        "backgroundColor": "#0F111A"
      },
      "edgeToEdgeEnabled": true
    },
    "plugins": ["expo-router", "expo-font"]
  }
}
```

### 6. Configurar expo-router no package.json

```json
{
  "main": "expo-router/entry"
}
```

### 7. Criar estrutura de pastas

```bash
mkdir -p src/theme src/store src/features/protocol-selection src/features/active-fast src/features/history src/components app
```

## Validação

```bash
cd fastic
npx expo start
# Deve compilar sem erros no Android (development build ou Expo Go)
# Verificar que react-native-reanimated/plugin está carregado
```

Checklist:

- [ ] `npx expo start` não retorna erros
- [ ] `react-native-reanimated/plugin` é o último item do array `plugins`
- [ ] `expo-router/entry` está configurado no `main` do package.json
- [ ] Estrutura de pastas `src/` criada conforme seção 3 do project.md

## Referências do project.md

- Seção 2 — Stack técnica obrigatória (tabela de dependências)
- Seção 2 — Setup inicial (comandos de instalação)
- Seção 3 — Arquitetura de pastas

## Docs MCP (Context7)

```bash
# Verificar docs do Expo para setup
ctx7 library expo
ctx7 docs /expo/docs "expo-router setup typescript project configuration"

# Verificar compatibilidade de versões
ctx7 docs /expo/docs "SDK 56 reanimated worklets compatibility"
```

## Próximo passo

→ [02-theme-restyle.md](02-theme-restyle.md)
