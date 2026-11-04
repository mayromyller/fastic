import { Box, Text } from "@/theme/components";

export function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <Box
      flexDirection="row"
      alignItems="center"
      justifyContent="space-between"
      paddingVertical="s3"
      borderBottomWidth={1}
      borderBottomColor="line"
    >
      <Text variant="barTitle">{label}</Text>
      <Text variant="body" color="inkMuted">
        {value}
      </Text>
    </Box>
  );
}
