import { Toggle } from "@/components/ui/toggle";
import { Box, Text } from "@/theme/components";

interface ToggleRowProps {
  title: string;
  caption: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

export function ToggleRow({ title, caption, value, onChange }: ToggleRowProps) {
  return (
    <Box
      flexDirection="row"
      alignItems="center"
      gap="s4"
      paddingVertical="s3"
      borderBottomWidth={1}
      borderBottomColor="line"
    >
      <Box flex={1}>
        <Text variant="barTitle">{title}</Text>
        <Text variant="body" fontSize={15} lineHeight={20} color="inkMuted" marginTop="s1">
          {caption}
        </Text>
      </Box>
      <Toggle value={value} label={title} onChange={onChange} />
    </Box>
  );
}
