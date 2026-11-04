# Fastic

App mobile de **acompanhamento de jejum intermitente** para **Android**, feito com Expo + React Native + TypeScript. Toda a interface está em português do Brasil, com tema claro e acento laranja.

O usuário escolhe um protocolo de jejum, acompanha o tempo em um mostrador animado e consulta histórico, sequência e métricas. Todos os dados ficam salvos localmente no aparelho; não há backend nem conta de usuário.

## O que o app faz

### Início (`/` → `HomeScreen`)

- Saudação pelo nome, bloco **Agora** com o estado do jejum e resumo de Sequência, Histórico e Métricas.
- Na primeira abertura, as boas-vindas (`/welcome`) pedem o nome e a permissão de notificações.

### Protocolo (`/protocol` → `ProtocolSelectionScreen`)

- Cinco protocolos fixos e o **Personalizado**, com o padrão já selecionado. Trocar aqui vale só para hoje.
- A folha do personalizado define as horas de jejum e de alimentação, e o protocolo fica salvo.

### Jejum (`/active-fast?protocolId=...` → `ActiveFastScreen`)

- Mostrador segmentado com o tempo restante e três estados: **Próximo jejum**, **Em andamento** e **Encerrado**.
- Banner com a fase do jejum e dicas, com o mascote animado.
- O jejum termina sozinho na meta e nunca conta além dela, com o app aberto ou fechado. "Encerrar jejum" grava a sessão como interrompida.
- A notificação fixa mostra o tempo restante, e o aviso "Meta atingida" abre a tela Encerrado.

### Histórico (`/history` → `HistoryScreen`)

- Total de jejuns e sequência do mês selecionado, calendário com meta, parcial e hoje, e lista por dia.

### Sequência (`/streak` → `StreakScreen`)

- Sequência atual, últimos 7 dias, recorde, marcos e histórico de sequências.

### Métricas (`/metrics` → `MetricsScreen`)

- Abas de 30 dias e 12 meses: horas, duração média, protocolos, dias da semana e horário de início.

### Preferências (`/preferences` → `PreferencesScreen`)

- Nome, protocolo padrão, frases, aviso de meta, lembrete diário e início da semana.

## Stack

| Camada          | Tecnologia                                                                |
| --------------- | ------------------------------------------------------------------------- |
| Framework       | Expo SDK 57 (React Native 0.86, React 19), com development build          |
| Linguagem       | TypeScript                                                                |
| Navegação       | `expo-router` (rotas por arquivo, Stack sem header)                       |
| Design system   | `@shopify/restyle` (tema tipado com `Box`/`Text`)                         |
| Animações       | `react-native-reanimated` 4 + `react-native-worklets`, `react-native-svg` |
| Persistência    | `tinybase` + persister `expo-sqlite` (banco `jejum.db`, modo tabular)     |
| Notificações    | `expo-notifications` (canal Android "Timer de Jejum")                     |
| Ícones          | `lucide-react-native`                                                     |
| Fontes          | Plus Jakarta Sans (títulos/números) e Hanken Grotesk (texto)              |
| Pacotes / build | Bun, EAS Build (`development`, `preview`, `production`)                   |

## Estrutura

```
app/                       # telas (expo-router): só renderizam, com a lógica vinda de um view-model
├─ _layout.tsx             # carrega fontes, inicializa store, pede permissão de notificação,
│                          # providers (TinyBase, Restyle, Lucide), Stack raiz e retomada do jejum
├─ index.tsx               # escolha do protocolo
├─ active-fast.tsx         # jejum ativo
└─ history.tsx           # histórico

src/                       # importado sempre pelo alias @/
├─ features/               # só lógica (.ts), por domínio
│  ├─ protocols/           # protocolo personalizado e view-model da escolha de protocolo
│  ├─ fasting/             # sessão ativa, timer, retomada e view-model do jejum ativo
│  └─ history/             # agrupamento por mês, sequência e view-model do histórico
├─ components/
│  ├─ ui/                  # componentes compartilhados (Button, TopBar, Dock, BottomSheet…)
│  └─ screens/<tela>/      # componentes usados por uma tela só
├─ store/                  # store TinyBase, schema, seed dos protocolos e queries
├─ services/               # notificationService (notificação fixa e aviso de meta)
├─ theme/                  # tema Restyle (cores, espaçamentos, variantes de texto), fontes e movimento
└─ utils/                  # formatação de datas e durações

modules/fasting-notification/  # módulo nativo (Kotlin) da notificação fixa com cronômetro
```

## Modelo de dados

Duas tabelas no TinyBase, persistidas em SQLite:

- **`protocols`**: `label`, `levelLabel`, `level`, `fastHours`, `eatHours`, `iconName`, `accent`. Os protocolos padrão entram via seed na primeira execução (`src/store/seed.ts`).
- **`sessions`**: `protocolId`, `startedAt`, `endedAt`, `targetDurationMs`, `actualDurationMs`, `status` (`active` | `completed` | `interrupted`).

## Como rodar

```bash
bun install
bun run android     # expo run:android: compila e instala o development build
# ou, com um dev build já instalado:
bun run start
```

O projeto usa módulos nativos (`expo-sqlite`, `expo-notifications`, `@expo/ui`), por isso precisa de um **development build**. O Expo Go não basta. Para builds na nuvem, use `eas build --profile development|preview|production`.

## Observações

- Plataforma alvo: só Android (`app.config.ts` → `platforms: ["android"]`, pacote `br.com.mmdev.fastic`).
- O status `interrupted` existe no schema, mas hoje o botão **Encerrar Jejum** sempre grava a sessão como `completed`. A diferença entre meta batida ou não aparece só pela % exibida no histórico.
- Na inicialização, sessões cujo id começa com `test-` são apagadas do banco.
