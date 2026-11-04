# Fastic

App mobile de **acompanhamento de jejum intermitente** para **Android**, feito com Expo + React Native + TypeScript. Toda a interface está em português do Brasil e usa um tema escuro único (fundo quase-preto azulado com acento índigo).

O usuário escolhe um protocolo de jejum, inicia um cronômetro com anel de progresso animado e consulta o histórico de sessões com estatísticas. Todos os dados ficam salvos localmente no aparelho; não há backend nem conta de usuário.

## O que o app faz

### 1. Escolha do protocolo (`/` → `ProtocolSelectionScreen`)

- Mostra uma grade 2×N com os protocolos disponíveis:

  | Protocolo     | Nível                           | Jejum / Alimentação   |
  | ------------- | ------------------------------- | --------------------- |
  | 13:11         | Iniciante                       | 13h / 11h             |
  | 16:8          | Intermediário (pré-selecionado) | 16h / 8h              |
  | 18:6          | Avançado                        | 18h / 6h              |
  | 20:4          | Guerreiro                       | 20h / 4h              |
  | 36h           | Monge                           | 36h / —               |
  | Personalizado | Crie o seu                      | definido pelo usuário |

- O card **Personalizado** abre uma folha inferior onde o usuário define as horas de jejum e de alimentação. O protocolo personalizado fica salvo.
- Botões **Escolher Plano** (vai para a tela do cronômetro) e **Consultar Histórico**.

### 2. Jejum ativo (`/jejum-ativo?protocolId=...` → `ActiveFastScreen`)

- Anel de progresso em SVG animado com Reanimated, com o tempo restante no centro (HH:MM:SS).
- Três estados: **Próximo jejum** (preparação) → **Em andamento** → **Encerrado**.
- Ao iniciar, cria uma sessão `active` no banco local e exibe uma **notificação** "Jejum em andamento" com o tempo restante, atualizada a cada 30 s.
- Se o app for fechado e reaberto, a sessão ativa é retomada a partir do `startedAt` salvo. Se a meta já tiver sido atingida, a sessão é marcada como concluída.
- Com um jejum em andamento, o botão voltar do Android pergunta se o usuário quer sair do app.

### 3. Histórico (`/historico` → `HistoryScreen`)

- Cards de estatística: **Total de Jejuns** (sessões concluídas no mês selecionado) e **Sequência Atual** (dias seguidos, até hoje, em que a meta foi batida; considera todo o histórico).
- Filtro por ano (`YearPicker`) e por mês (pílulas em `MonthPillSelector`).
- Lista das sessões do mês com dia ("Hoje", "Ontem", "24 de Mai"), duração, protocolo e % da meta atingida.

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
├─ jejum-ativo.tsx         # jejum ativo
└─ historico.tsx           # histórico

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

- Plataforma alvo: só Android (`app.config.ts` → `platforms: ["android"]`, pacote `com.mmdev11.fastic`).
- O status `interrupted` existe no schema, mas hoje o botão **Encerrar Jejum** sempre grava a sessão como `completed`. A diferença entre meta batida ou não aparece só pela % exibida no histórico.
- Na inicialização, sessões cujo id começa com `test-` são apagadas do banco.
