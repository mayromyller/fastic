import {
  CalendarCheck,
  Medal,
  Mountain,
  Sparkles,
  TrendingUp,
  Trophy,
  type LucideIcon,
} from "lucide-react-native";
import { Box, Text } from "@/theme/components";
import { fonts, palette, type ColorKey } from "@/theme/theme";
import { SegmentBar } from "./segment-bar";

const milestoneIcons: Record<number, LucideIcon> = {
  3: Sparkles,
  7: CalendarCheck,
  14: TrendingUp,
  30: Medal,
  60: Mountain,
  100: Trophy,
};

type MilestoneState = "done" | "next" | "locked";

const stateStyle: Record<
  MilestoneState,
  { background: ColorKey; icon: string; name: ColorKey; caption: ColorKey; number: ColorKey }
> = {
  done: {
    background: "orange",
    icon: palette.onOrange,
    name: "ink",
    caption: "orangeInk",
    number: "orangeInk",
  },
  next: {
    background: "orangeTint",
    icon: palette.orangeInk,
    name: "ink",
    caption: "inkMuted",
    number: "ink",
  },
  locked: {
    background: "surfaceRaised",
    icon: palette.inkFaint,
    name: "inkMuted",
    caption: "inkMuted",
    number: "inkFaint",
  },
};

interface MilestoneItem {
  days: number;
  name: string;
  state: MilestoneState;
  caption: string;
}

interface MilestoneListProps {
  header: string;
  filled: number;
  total: number;
  items: MilestoneItem[];
  current: number;
}

function MilestoneRow({ item, current }: { item: MilestoneItem; current: number }) {
  const style = stateStyle[item.state];
  const Icon = milestoneIcons[item.days];

  return (
    <Box
      flexDirection="row"
      alignItems="center"
      gap="s4"
      paddingVertical="s3"
      borderBottomWidth={1}
      borderBottomColor="line"
    >
      <Box
        width={56}
        height={56}
        borderRadius="md"
        backgroundColor={style.background}
        borderWidth={item.state === "next" ? 1.5 : 0}
        borderColor="orange"
        alignItems="center"
        justifyContent="center"
      >
        <Icon size={26} color={style.icon} strokeWidth={1.75} />
      </Box>
      <Box flex={1}>
        <Text variant="bodyStrong" color={style.name}>
          {item.name}
        </Text>
        <Text variant="caption" lineHeight={24} color={style.caption}>
          {item.caption}
        </Text>
        {item.state === "next" && (
          <Box marginTop="s2">
            <SegmentBar filled={current} total={item.days} />
          </Box>
        )}
      </Box>
      <Box alignItems="flex-end">
        <Text variant="homeMetric" fontSize={24} lineHeight={28} color={style.number}>
          {item.days}
        </Text>
        <Text variant="caption" fontSize={13} fontFamily={fonts.medium}>
          dias
        </Text>
      </Box>
    </Box>
  );
}

export function MilestoneList({ header, filled, total, items, current }: MilestoneListProps) {
  return (
    <Box marginTop="s10">
      <Text variant="title" accessibilityRole="header">
        Marcos
      </Text>
      <Text variant="caption" marginTop="s1">
        {header}
      </Text>
      <Box marginTop="s3" marginBottom="s2">
        <SegmentBar filled={filled} total={total} />
      </Box>
      {items.map((item) => (
        <MilestoneRow key={item.days} item={item} current={current} />
      ))}
    </Box>
  );
}
