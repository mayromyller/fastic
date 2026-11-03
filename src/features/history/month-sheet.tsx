import { BottomSheet } from "../../components/bottom-sheet";
import { MONTHS_LONG } from "../../utils/format";
import { OptionList } from "./option-list";

interface MonthSheetProps {
  visible: boolean;
  year: string;
  months: string[]; // chaves "YYYY-MM", da mais recente para a mais antiga
  selectedMonth: string;
  onSelect: (monthKey: string) => void;
  onDismiss: () => void;
}

export function MonthSheet({
  visible,
  year,
  months,
  selectedMonth,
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
        options={months.map((key) => ({
          key,
          label: MONTHS_LONG[parseInt(key.split("-")[1], 10) - 1],
        }))}
        selectedKey={selectedMonth}
        onSelect={onSelect}
      />
    </BottomSheet>
  );
}
