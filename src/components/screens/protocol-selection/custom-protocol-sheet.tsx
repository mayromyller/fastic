import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react-native";
import { Box, Text } from "@/theme/components";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Ruler } from "@/components/ui/ruler";
import { StepperButton } from "@/components/ui/stepper-button";

interface CustomProtocolSheetProps {
  visible: boolean;
  initialFastHours: number;
  initialEatHours: number;
  onDismiss: () => void;
  onSave: (fastHours: number, eatHours: number) => void;
}

interface StepperRowProps {
  label: string;
  unitLabel: string;
  value: number;
  min: number;
  max?: number;
  onChange: (value: number) => void;
  divider?: boolean;
}

function StepperRow({ label, unitLabel, value, min, max, onChange, divider }: StepperRowProps) {
  return (
    <Box
      flexDirection="row"
      alignItems="center"
      justifyContent="space-between"
      paddingVertical="s3"
      borderTopWidth={divider ? 1 : 0}
      borderTopColor="line"
    >
      <Text variant="body">{label}</Text>
      <Box flexDirection="row" alignItems="center" gap="s2">
        <StepperButton
          icon={Minus}
          label={`Menos ${unitLabel}`}
          disabled={value <= min}
          onPress={() => onChange(Math.max(min, value - 1))}
        />
        <Box minWidth={64} alignItems="center">
          <Text variant="numeral">{value} h</Text>
        </Box>
        <StepperButton
          icon={Plus}
          label={`Mais ${unitLabel}`}
          disabled={max !== undefined && value >= max}
          onPress={() => onChange(max !== undefined ? Math.min(max, value + 1) : value + 1)}
        />
      </Box>
    </Box>
  );
}

export function CustomProtocolSheet({
  visible,
  initialFastHours,
  initialEatHours,
  onDismiss,
  onSave,
}: CustomProtocolSheetProps) {
  const [fastHours, setFastHours] = useState(initialFastHours);
  const [eatHours, setEatHours] = useState(initialEatHours);

  useEffect(() => {
    if (visible) {
      setFastHours(initialFastHours);
      setEatHours(initialEatHours);
    }
  }, [visible]);

  return (
    <BottomSheet
      visible={visible}
      onDismiss={onDismiss}
      title="Jejum personalizado"
      caption={`${fastHours} h de jejum, ${eatHours} h de alimentação`}
    >
      <Box marginTop="s2">
        <StepperRow
          label="Horas de jejum"
          unitLabel="horas de jejum"
          value={fastHours}
          min={1}
          onChange={setFastHours}
        />
        <StepperRow
          label="Horas de alimentação"
          unitLabel="horas de alimentação"
          value={eatHours}
          min={1}
          max={23}
          onChange={setEatHours}
          divider
        />
      </Box>
      <Box marginTop="s4" marginBottom="s6">
        <Ruler fastHours={fastHours} eatHours={eatHours} on />
      </Box>
      <Button label="Salvar protocolo" onPress={() => onSave(fastHours, eatHours)} block />
    </BottomSheet>
  );
}
