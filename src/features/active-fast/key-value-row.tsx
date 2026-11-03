import { Box, Text } from "../../theme/components";

interface KeyValueRowProps {
  items: [{ label: string; value: string }, { label: string; value: string }];
}

// Par de fatos lado a lado, entre divisórias.
export function KeyValueRow({ items }: KeyValueRowProps) {
  return (
    <Box
      flexDirection="row"
      paddingVertical="s4"
      borderTopWidth={1}
      borderBottomWidth={1}
      borderColor="line"
    >
      {items.map((item, i) => (
        <Box
          key={item.label}
          flex={1}
          paddingLeft={i > 0 ? "s5" : "s0"}
          borderLeftWidth={i > 0 ? 1 : 0}
          borderLeftColor="line"
        >
          <Text variant="caption">{item.label}</Text>
          <Text variant="numeral">{item.value}</Text>
        </Box>
      ))}
    </Box>
  );
}
