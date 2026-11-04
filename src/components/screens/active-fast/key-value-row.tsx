import { Box, Text } from "@/theme/components";

interface KeyValueRowProps {
  items: [{ label: string; value: string }, { label: string; value: string }];
  closed?: boolean;
}

// Par de fatos lado a lado, entre divisórias.
export function KeyValueRow({ items, closed = true }: KeyValueRowProps) {
  return (
    <Box
      flexDirection="row"
      paddingVertical="s4"
      borderTopWidth={1}
      borderBottomWidth={closed ? 1 : 0}
      borderColor="line"
    >
      {items.map((item, i) => (
        <Box key={item.label} flex={1}>
          <Box
            paddingLeft={i > 0 ? "s5" : "s0"}
            borderLeftWidth={i > 0 ? 1 : 0}
            borderLeftColor="line"
          >
            <Text variant="caption">{item.label}</Text>
            <Text variant="numeral" lineHeight={26}>
              {item.value}
            </Text>
          </Box>
        </Box>
      ))}
    </Box>
  );
}
