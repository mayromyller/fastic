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

## Contrato funcional para o redesign

O redesign **só melhora a interface**. Ele não cria funcionalidades, não remove nenhuma e não muda regra de negócio. Esta seção descreve tudo o que o app **faz hoje**. O novo design pode mudar a aparência de cada item à vontade, mas cada um precisa continuar existindo e funcionando do mesmo jeito.

### O que pode mudar

- Cores, tipografia, espaçamentos, raios, sombras, ícones (a forma, não o significado) e o tema Restyle (`src/theme/`).
- O layout de cada tela: hierarquia visual, posição dos elementos, tamanhos e grade (desde que nenhum elemento listado abaixo suma).
- Animações e microinterações (Reanimated), incluindo trocar, melhorar ou acrescentar transições.
- Componentes visuais em `src/components/` e o JSX das telas em `app/*.tsx`: podem ser reescritos, divididos ou trocados por `@expo/ui`.
- Textos de apoio (subtítulos, mensagens) podem ser polidos, mas sempre em pt-BR e com o mesmo sentido.
- Acessibilidade e legibilidade: contraste, áreas de toque, `accessibilityLabel`.

### O que não pode mudar

| Camada            | Arquivos                                                   | Por quê                                                                                                                                                                              |
| ----------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Schema e dados    | `src/store/schema.ts`, `store.ts`, `seed.ts`, `queries.ts` | Tabelas `protocols` e `sessions`, os campos, os ids dos protocolos (`protocol-1` … `protocol-6`) e o banco `jejum.db` precisam ser compatíveis com os dados que já estão no aparelho |
| Regras de negócio | `src/features/**/*.ts`                                     | Cálculo de sequência, total, progresso, retomada de sessão e criação e encerramento de sessão                                                                                        |
| Serviços          | `src/services/notificationService.ts`                      | Canal, id e conteúdo da notificação de progresso                                                                                                                                     |
| Rotas             | nomes dos arquivos em `app/`                               | Os caminhos `/`, `/jejum-ativo` (com o parâmetro `protocolId`) e `/historico`                                                                                                        |
| Plataforma        | `app.config.ts`                                            | Só Android, tema escuro único, pacote `com.mmdev11.fastic`                                                                                                                           |

Se o novo design **exigir** uma mudança em alguma dessas camadas (por exemplo, um dado novo para exibir), trate isso como uma feature à parte, fora do redesign.

### Inventário de funcionalidades por tela

#### Tela 1: Escolha do protocolo (`/`)

| #    | Funcionalidade                      | Comportamento obrigatório                                                                                                                                                                                      |
| ---- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.1  | Lista de protocolos                 | Mostra **todos** os registros da tabela `protocols`, na ordem da tabela. Hoje são 6                                                                                                                            |
| 1.2  | Conteúdo de cada card               | Ícone (`iconName`), cor de acento (`accent`: indigo, orange, teal ou muted), rótulo (`label`, ex. "16:8") e nível (`levelLabel`, ex. "INTERMEDIÁRIO")                                                          |
| 1.3  | Seleção                             | Tocar num card seleciona aquele protocolo. Só um fica selecionado por vez, com indicação visual clara do selecionado                                                                                           |
| 1.4  | Seleção padrão                      | `protocol-2` (16:8) vem selecionado ao abrir a tela                                                                                                                                                            |
| 1.5  | Card "Personalizado" (`protocol-6`) | Tem um visual diferenciado e mais discreto. Ao tocar, **não** seleciona direto: abre a folha de criação                                                                                                        |
| 1.6  | Folha "Jejum Personalizado"         | Dois controles numéricos: **Horas de Jejum** (mínimo 1, sem máximo; começa em 16) e **Horas de Alimentação** (de 1 a 23; começa em 8). Botão **Salvar Protocolo**. Fecha ao tocar fora ou no voltar do Android |
| 1.7  | Salvar personalizado                | Grava em `protocol-6` com `label = "{jejum}:{alimentação}"`, fecha a folha e deixa `protocol-6` selecionado. Depois disso o card mostra o novo rótulo                                                          |
| 1.8  | Botão **Escolher Plano**            | Navega para `/jejum-ativo` com o `protocolId` selecionado. **Não** inicia o jejum: só abre a tela de preparação                                                                                                |
| 1.9  | Botão **Consultar Histórico**       | Navega para `/historico`                                                                                                                                                                                       |
| 1.10 | Rolagem                             | Se a tela for maior que o display, os cards e os botões precisam continuar alcançáveis por rolagem                                                                                                             |

#### Tela 2: Jejum ativo (`/jejum-ativo?protocolId=…`)

| #    | Funcionalidade           | Comportamento obrigatório                                                                                                                                                                                      |
| ---- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2.1  | Três estados             | **Preparação** → **Em andamento** → **Encerrado**. Cada estado precisa ser visualmente distinguível. Hoje os rótulos são "PRÓXIMO JEJUM", "EM ANDAMENTO" e "ENCERRADO"                                         |
| 2.2  | Tempo exibido            | Na preparação, mostra a duração total do protocolo (`fastHours`:00:00). Em andamento, mostra o **tempo restante** em HH:MM:SS, atualizado a cada segundo                                                       |
| 2.3  | Indicador de progresso   | Representa `elapsed / target` de 0 a 100%, com transição animada (hoje é um anel). Durante o jejum tem um destaque "vivo" (hoje é um pulso de brilho)                                                          |
| 2.4  | Mensagem de apoio        | Antes ou durante o jejum: orientação de preparação e hidratação. Depois de encerrar: mensagem de parabéns                                                                                                      |
| 2.5  | Botão **Começar Jejum**  | Só aparece na preparação. Cria a sessão, inicia o cronômetro e a notificação                                                                                                                                   |
| 2.6  | Botão **Encerrar Jejum** | Só aparece com o jejum em andamento. Tem visual de ação destrutiva/de alerta. Encerra a sessão e cancela a notificação                                                                                         |
| 2.7  | Estado encerrado         | O botão aparece desabilitado com o texto "Encerrado". Nenhuma ação fica disponível além de navegar                                                                                                             |
| 2.8  | Atalho para o histórico  | Botão sempre visível que leva a `/historico`                                                                                                                                                                   |
| 2.9  | Retomada                 | Ao abrir a tela com uma sessão `active` desse protocolo, o jejum continua do tempo real decorrido. Se a meta já tiver passado, a sessão abre direto como encerrada                                             |
| 2.10 | Voltar do Android        | Com o jejum em andamento e a tela em foco, abre o diálogo "Sair da aplicação / Deseja sair da aplicação?" com as opções **Não** e **Sim** (Sim fecha o app). Nos outros estados, o voltar funciona normalmente |
| 2.11 | Notificação              | Título "Jejum em andamento" e texto "{protocolo} — HH:MM:SS restante", atualizada a cada 30 s. Isso fica fora da UI do app e **não** faz parte do redesign                                                     |

#### Tela 3: Histórico (`/historico`)

| #   | Funcionalidade          | Comportamento obrigatório                                                                                                                                                                                                                                                                                                                   |
| --- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3.1 | Voltar                  | Botão que retorna para a tela anterior (`router.back()`)                                                                                                                                                                                                                                                                                    |
| 3.2 | **Total de Jejuns**     | Quantidade de sessões com status `completed` no mês selecionado                                                                                                                                                                                                                                                                             |
| 3.3 | **Sequência Atual**     | Valor de `calculateStreak` sobre todo o histórico, exibido com a unidade "dias". Conta dias seguidos (fuso local, pelo início da sessão) de hoje para trás em que alguma sessão `completed` bateu a meta; dia sem sessão, ou só com sessões abaixo da meta ou `interrupted`, quebra a sequência. Hoje ainda sem sessão encerrada não quebra |
| 3.4 | Seletor de ano          | Mostra o ano selecionado (começa no ano corrente). Ao abrir, lista só os anos que têm sessões, do mais recente para o mais antigo. Escolher um ano filtra os meses                                                                                                                                                                          |
| 3.5 | Seletor de mês          | Mostra só os meses do ano selecionado que têm sessões, do mais recente para o mais antigo, com rótulos abreviados (Jan … Dez). Só um mês fica selecionado. Se o mês atual não existir no ano escolhido, seleciona automaticamente o mais recente                                                                                            |
| 3.6 | Lista de sessões do mês | Cada item mostra: **dia** ("Hoje", "Ontem" ou "D de Mês"), **duração** ("Xh MMm"), **protocolo** (rótulo, ou "16:8" como fallback) e **status**                                                                                                                                                                                             |
| 3.7 | Status do item          | `completed`: ícone de sucesso e "{N}% da meta". `interrupted`: ícone de erro e o texto "Interrompido" em cor de alerta. Os dois visuais precisam existir no design, mesmo que hoje o app não grave `interrupted`                                                                                                                            |
| 3.8 | Lista vazia             | Mensagem "Nenhuma sessão neste mês"                                                                                                                                                                                                                                                                                                         |
| 3.9 | Valores extremos        | O layout precisa aguentar durações e percentuais longos (ex. "1850h 38m", "11566% da meta", que são dados reais no aparelho) sem quebrar ou cortar                                                                                                                                                                                          |

#### Global

| #   | Funcionalidade | Comportamento obrigatório                                                                       |
| --- | -------------- | ----------------------------------------------------------------------------------------------- |
| G.1 | Carregamento   | Enquanto as fontes e o store carregam, mostra um indicador de carregamento em fundo escuro      |
| G.2 | Permissão      | Pede permissão de notificação na inicialização                                                  |
| G.3 | Idioma         | 100% pt-BR                                                                                      |
| G.4 | Tema           | Escuro único, com status bar de ícones claros e layout edge-to-edge (respeitando as safe areas) |

### Checklist de aceite do redesign

- [ ] Todos os itens 1.x, 2.x, 3.x e G.x acima continuam presentes e se comportando igual.
- [ ] Nenhum arquivo da tabela "O que não pode mudar" foi alterado (`git diff --stat` só mostra `src/theme/`, `src/components/`, `app/*.tsx` e assets).
- [ ] Dados que já estavam no aparelho aparecem corretamente depois da atualização: protocolos, protocolo personalizado salvo e histórico.
- [ ] Os estados pouco vistos também foram desenhados: folha personalizada, seletor de ano aberto, jejum em andamento, jejum encerrado, item "Interrompido", lista vazia e tela de carregamento.
- [ ] As capturas em `screenshot/` servem como base para comparar o antes e o depois.

## Observações

- Plataforma alvo: só Android (`app.config.ts` → `platforms: ["android"]`, pacote `com.mmdev11.fastic`).
- O status `interrupted` existe no schema, mas hoje o botão **Encerrar Jejum** sempre grava a sessão como `completed`. A diferença entre meta batida ou não aparece só pela % exibida no histórico.
- Na inicialização, sessões cujo id começa com `test-` são apagadas do banco.
- Corrigir esses pontos muda regra de negócio, então isso fica **fora do escopo do redesign**. Trate em uma tarefa separada.
