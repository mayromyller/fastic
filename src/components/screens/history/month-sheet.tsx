import { BottomSheet } from "@/components/ui/bottom-sheet";
import { OptionList } from "./option-list";

interface MonthSheetProps {
  visible: boolean;
  year: string;
  options: { key: string; label: string }[];
  selectedKey: string;
  onSelect: (key: string) => void;
  onDismiss: () => void;
}

export function MonthSheet({
  visible,
  year,
  options,
  selectedKey,
  onSelect,
  onDismiss,
}: MonthSheetProps) {
  return (
    <BottomSheet
      visible={visible}
      onDismiss={onDismiss}
      title="Mês"
      caption={`Só aparecem meses de ${year} com sessões.`}
    >
      <OptionList
        variant="bodyStrong"
        options={options}
        selectedKey={selectedKey}
        onSelect={onSelect}
      />
    </BottomSheet>
  );
}
