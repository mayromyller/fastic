import { Minus, Plus } from "lucide-react-native";
import { StepperButton } from "@/components/ui/stepper-button";
import { Box, Text } from "@/theme/components";

interface ReminderTimeRowProps {
  time: string;
  onEarlier: () => void;
  onLater: () => void;
}

export function ReminderTimeRow({ time, onEarlier, onLater }: ReminderTimeRowProps) {
  return (
    <Box
      flexDirection="row"
      alignItems="center"
      justifyContent="space-between"
      minHeight={72}
      paddingVertical="s3"
      borderBottomWidth={1}
      borderBottomColor="line"
    >
      <Text variant="bodyStrong">Horário do lembrete</Text>
      <Box flexDirection="row" alignItems="center" gap="s2">
        <StepperButton icon={Minus} label="30 minutos antes" size={48} onPress={onEarlier} />
        <Box minWidth={72} alignItems="center">
          <Text variant="homeMetric" fontSize={24} lineHeight={28}>
            {time}
          </Text>
        </Box>
        <StepperButton icon={Plus} label="30 minutos depois" size={48} onPress={onLater} />
      </Box>
    </Box>
  );
}
