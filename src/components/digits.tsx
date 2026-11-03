import { useTheme } from "@shopify/restyle";
import { Box, Text } from "../theme/components";
import type { ColorKey, Theme } from "../theme/theme";

interface DigitsProps {
  value: string;
  variant: keyof Omit<Theme["textVariants"], "defaults">;
  color?: ColorKey;
}

// Número que muda (cronômetro): cada dígito numa célula fixa de 0.62em, dois-pontos 0.3em.
// DM Sans não tem algarismos tabulares; sem isso o texto "pula" a cada segundo.
export function Digits({ value, variant, color }: DigitsProps) {
  const theme = useTheme<Theme>();
  const fontSize = theme.textVariants[variant].fontSize;

  return (
    <Box flexDirection="row" accessible accessibilityLabel={value}>
      {value.split("").map((char, i) => (
        <Box key={i} width={fontSize * (char === ":" ? 0.3 : 0.62)} alignItems="center">
          <Text variant={variant} color={color} letterSpacing={0}>
            {char}
          </Text>
        </Box>
      ))}
    </Box>
  );
}
