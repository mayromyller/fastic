import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { History } from "lucide-react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { FastingBanner } from "@/components/screens/active-fast/fasting-banner";
import { FastingDial } from "@/components/screens/active-fast/fasting-dial";
import { KeyValueRow } from "@/components/screens/active-fast/key-value-row";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Digits } from "@/components/ui/digits";
import { Dock } from "@/components/ui/dock";
import { TopBar } from "@/components/ui/top-bar";
import { useActiveFastViewModel } from "@/features/fasting/use-active-fast-view-model";
import { Box, Text } from "@/theme/components";
import { duration } from "@/theme/motion";

export default function ActiveFastScreen() {
  const vm = useActiveFastViewModel();

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
      <Box flex={1} backgroundColor="ground">
        <TopBar
          title={vm.title}
          onBack={vm.goBack}
          action={{ icon: History, label: "Histórico", onPress: vm.openHistory }}
        />
        <ScrollView showsVerticalScrollIndicator={false}>
          <Animated.View
            key={vm.status}
            entering={FadeIn.duration(duration.slow)}
            style={{ marginTop: -8 }}
          >
            <FastingDial progress={vm.progress} targetHours={vm.targetHours} state={vm.status}>
              <Text variant="label" color={vm.stateColor}>
                {vm.stateLabel}
              </Text>
              <Box flexDirection="row" alignItems="baseline" marginTop="s2" marginBottom="s1">
                <Digits value={vm.clock.hm} variant="timer" />
                <Digits value={vm.clock.seconds} variant="timerSeconds" color="inkMuted" />
              </Box>
              <Text variant="caption">{vm.caption}</Text>
            </FastingDial>
          </Animated.View>

          <Box paddingHorizontal="s5" paddingTop="s1" paddingBottom="s4">
            <Text variant="bodyLg" textBreakStrategy="balanced">
              {vm.message}
            </Text>
            <Box marginTop="s6">
              <KeyValueRow items={vm.details} closed={vm.status !== "active"} />
            </Box>
          </Box>
        </ScrollView>

        {vm.banner && <FastingBanner content={vm.banner} />}

        <Dock>
          {vm.status === "preparing" && (
            <Button label={vm.startLabel} onPress={vm.startFast} block />
          )}
          {vm.status === "active" && (
            <Button label="Encerrar jejum" variant="danger" onPress={vm.stopFast} block />
          )}
          {vm.status === "completed" && <Button label="Encerrado" disabled block />}
        </Dock>
      </Box>

      <ConfirmDialog
        visible={vm.exitDialog.visible}
        title="Sair da aplicação"
        message="Deseja sair da aplicação? O jejum continua contando."
        cancelLabel="Não"
        confirmLabel="Sim"
        onCancel={vm.exitDialog.cancel}
        onConfirm={vm.exitDialog.confirm}
      />
    </SafeAreaView>
  );
}
