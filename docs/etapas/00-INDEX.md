# Índice de Etapas — App de Jejum Intermitente

> Mapa de dependências e sequência de implementação.
> Cada etapa é autocontida e possui validação própria antes de avançar.

## Fluxo de Execução

```
01 (setup) → 02 (theme) → 03 (store) → 04 (navigation) → 05 (components) → 06 (tela1) → 07 (tela2) → 08 (tela3) → 09 (animações) → 10 (integração)
```

## Etapas

| #   | Arquivo                                                    | Título                        | Depende de | Status       |
| --- | ---------------------------------------------------------- | ----------------------------- | ---------- | ------------ |
| 01  | [01-setup-expo.md](01-setup-expo.md)                       | Setup Expo + Dependências     | —          | ✅ Concluída |
| 02  | [02-theme-restyle.md](02-theme-restyle.md)                 | Tema Restyle + Design Tokens  | 01         | ✅ Concluída |
| 03  | [03-store-tinybase.md](03-store-tinybase.md)               | Store TinyBase + Persistência | 01         | ✅ Concluída |
| 04  | [04-navigation.md](04-navigation.md)                       | Navegação Expo Router         | 03         | ✅ Concluída |
| 05  | [05-shared-components.md](05-shared-components.md)         | Componentes Compartilhados    | 04         | ✅ Concluída |
| 06  | [06-tela1-protocolo.md](06-tela1-protocolo.md)             | Tela 1 — Seleção de Protocolo | 05         | ✅ Concluída |
| 07  | [07-tela2-jejum-ativo.md](07-tela2-jejum-ativo.md)         | Tela 2 — Jejum Ativo          | 06         | ✅ Concluída |
| 08  | [08-tela3-historico.md](08-tela3-historico.md)             | Tela 3 — Histórico            | 07         | ✅ Concluída |
| 09  | [09-animations-reanimated.md](09-animations-reanimated.md) | Animações Reanimated          | 08         | ✅ Concluída |
| 10  | [10-integracao-final.md](10-integracao-final.md)           | Integração Final + Validação  | 09         | ⬜ Pendente  |

## Regras de Progressão

1. **Não pular etapas** — cada uma valida a anterior antes de prosseguir.
2. **Executar etapas em ordem** — 01 → 02 → 03 → 04 → 05 → 06 → 07 → 08 → 09 → 10.
3. **Etapa 09 (animações)** só começa depois que a etapa 08 estiver funcional.
4. **Etapa 10** é validação final — executar o checklist completo da seção 12 do `project.md`.

## Como Usar

1. Abra o arquivo da etapa atual.
2. Siga os passos de implementação.
3. Execute o comando de validação.
4. Ao passar, marque o status neste índice como ✅ e avance para a próxima etapa.

## Referências

- [project.md](../../project.md) — especificação completa do projeto
- [references/](../../references/) — imagens de referência das 3 telas
