import { BottomSheet } from "../../components/bottom-sheet";
import { OptionList } from "./option-list";

interface YearSheetProps {
  visible: boolean;
  years: string[];
  selectedYear: string;
  onSelect: (year: string) => void;
  onDismiss: () => void;
}

export function YearSheet({ visible, years, selectedYear, onSelect, onDismiss }: YearSheetProps) {
  return (
    <BottomSheet
      visible={visible}
      onDismiss={onDismiss}
      title="Ano"
      caption="Só aparecem anos com sessões."
    >
      <OptionList
        variant="numeral"
        options={years.map((y) => ({ key: y, label: y }))}
        selectedKey={selectedYear}
        onSelect={onSelect}
      />
    </BottomSheet>
  );
}
