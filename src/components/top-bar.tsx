import { ArrowLeft, type LucideIcon } from "lucide-react-native";
import { Box, Text } from "../theme/components";
import { BrandLogo } from "./brand-logo";
import { IconButton } from "./icon-button";

interface TopBarAction {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
}

interface TopBarProps {
  title?: string;
  logo?: boolean;
  onBack?: () => void;
  action?: TopBarAction;
}

// Barra do topo (56px): voltar, título curto ou logo, ação opcional à direita.
export function TopBar({ title, logo = false, onBack, action }: TopBarProps) {
  return (
    <Box flexDirection="row" alignItems="center" gap="s2" minHeight={56} paddingHorizontal="s2">
      {onBack && <IconButton icon={ArrowLeft} label="Voltar" onPress={onBack} plain />}
      <Box flex={1} paddingLeft={onBack ? "s0" : "s3"}>
        {logo ? (
          <BrandLogo height={32} />
        ) : (
          <Text variant="barTitle" numberOfLines={1}>
            {title}
          </Text>
        )}
      </Box>
      {action && (
        <IconButton icon={action.icon} label={action.label} onPress={action.onPress} plain />
      )}
    </Box>
  );
}
