import { Box, Text } from "@/theme/components";

export function HowItWorks({ rules }: { rules: string[] }) {
  return (
    <Box marginTop="s10">
      <Text variant="title" accessibilityRole="header">
        Como funciona
      </Text>
      <Box marginTop="s2">
        {rules.map((rule, index) => (
          <Box
            key={rule}
            flexDirection="row"
            gap="s5"
            paddingVertical="s3"
            borderBottomWidth={1}
            borderBottomColor="line"
          >
            <Box width={16}>
              <Text variant="homeMetric" color="orangeInk">
                {index + 1}
              </Text>
            </Box>
            <Box flex={1}>
              <Text variant="body">{rule}</Text>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
