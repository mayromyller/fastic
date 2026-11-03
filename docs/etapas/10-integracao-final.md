# Etapa 10 — Integração Final + Validação

## Objetivo

Executar o checklist completo de aceite (seção 12 do project.md), validar o fluxo end-to-end, e aplicar ajustes finais.

## Pré-requisitos

- [ ] Todas as etapas anteriores (01-09) concluídas

## Checklist de Aceite (seção 12 do project.md)

### Cores

- [ ] As 3 telas usam as cores exatas listadas na seção 4
- [ ] Conferir com color picker sobre capturas reais do app rodando

### Tela 1

- [ ] Card "16:8" aparece pré-selecionado na primeira renderização
- [ ] Card "Personalizado" tem opacidade reduzida e não exibe valor numérico

### Tela 2

- [ ] O anel anima corretamente de 0% a 100%
- [ ] Texto central atualiza quando o jejum está ativo

### Tela 3

- [ ] Labels dos StatCard estão em caixa normal — NÃO uppercase

### Dados

- [ ] Sessões persistem entre reinícios do app (fechar e reabrir)
- [ ] "Sequência Atual" recalcula ao completar ou interromper

### Geral

- [ ] Todos os textos em pt-BR, idênticos aos do project.md
- [ ] Nenhum código condiciona comportamento por `Platform.OS === 'ios'`
- [ ] Tema aplicado via único `ThemeProvider`, sem estilos inline divergindo

## Fluxo de Validação End-to-End

```
1. Abrir app → Tela 1: "Escolha um jejum"
2. Verificar: 6 cards em grid 2x3, "16:8" pré-selecionado
3. Tocar em "18:6" → card selecionado muda (borda + glow)
4. Tocar em "16:8" de volta → retorna seleção
5. Tocar no card "16:8" (navega automaticamente) → Tela 2
6. Verificar: ring com "PRÓXIMO JEJUM" + "16h"
7. Tocar "Começar Jejum" → ring começa a preencher
8. Verificar: texto muda para "EM ANDAMENTO" + countdown
9. Tocar "Encerrar Jejum" → sessão salva
10. Tocar botão histórico (canto superior) → Tela 3
11. Verificar: "Total de Jejuns" = 1, "Sequência Atual" = 1
12. Verificar: sessão aparece na lista com "Hoje"
13. Fechar e reabrir app → dados persistem
14. Navegar para Tela 3 → dados ainda lá
```

## Ajustes Finais

Após validação, verificar:

1. **SafeAreaView** em todas as telas — conteúdo colado ao topo
2. **Status bar** com ícones claros (`style="light"`) — configurar em app.json ou _layout.tsx
3. **Edge-to-edge** habilitado no Android — verificar em app.json
4. **Fontes** carregadas antes de renderizar (loading spinner no _layout.tsx)
5. **Store** inicializado antes de renderizar (loading spinner no _layout.tsx)
6. **Navegação** funciona em ambos os sentidos (voltar/avançar)
7. **FlatList** com `contentContainerStyle` correto para padding inferior

### Status Bar

```tsx
// app/_layout.tsx — adicionar se necessário
import { StatusBar } from "expo-status-bar";

// Dentro do return:
<StatusBar style="light" />;
```

### Textos pt-BR

Verificar que todos os textos estão idênticos ao project.md:

| Tela | Texto       | Esperado                                                              |
| ---- | ----------- | --------------------------------------------------------------------- |
| 1    | Título      | "Escolha um jejum"                                                    |
| 1    | Subtítulo   | "Selecione a janela de jejum que melhor se adapta à sua rotina hoje." |
| 1    | Labels      | INICIANTE, INTERMEDIÁRIO, AVANÇADO, GUERREIRO, MONGE, CRIE O SEU      |
| 2    | Label ring  | "PRÓXIMO JEJUM"                                                       |
| 2    | Botão       | "Começar Jejum"                                                       |
| 2    | Link        | "Definir lembrete"                                                    |
| 2    | Texto apoio | "Prepare-se para o seu período de jejum. Mantenha-se hidratado."      |
| 3    | Título      | "Histórico de Jejum"                                                  |
| 3    | Stat labels | "Total de Jejuns", "Sequência Atual"                                  |
| 3    | Seção       | "Neste Mês"                                                           |
| 3    | Botão       | "Carregar mais meses"                                                 |

### Nenhum Platform.OS

Verificar com grep:

```bash
grep -r "Platform.OS" src/ app/
# Deve retornar vazio — nenhum condicional iOS
```

## Validação Final

```bash
npx expo start
# Executar fluxo completo end-to-end
# Verificar checklist acima item por item
# Tirar screenshot de cada tela para conferência visual
```

## Referências do project.md

- Seção 6 — Navegação (ícone histórico Tela 2)
- Seção 12 — Checklist de aceite (Definition of Done)

## Docs MCP (Context7)

```bash
# Verificar docs finais se necessário
ctx7 docs /expo/docs "status bar light style edge to edge android"
ctx7 docs /expo/docs "safe area view insets"
```

## Conclusão

Ao finalizar esta etapa, o app está funcional com:

- ✅ 3 telas implementadas conforme referência visual
- ✅ Tema Restyle com design tokens consistentes
- ✅ Persistência local via TinyBase + SQLite
- ✅ Animações Reanimated em todas as telas
- ✅ Navegação completa entre telas
- ✅ Fluxo: selecionar protocolo → iniciar jejum → ver histórico
- ✅ Todos os textos em pt-BR
- ✅ Android exclusivo (sem condicionais iOS)
