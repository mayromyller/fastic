import { useEffect, useRef } from "react";
import { KeyboardAvoidingView, ScrollView } from "react-native";
import { WelcomeHero } from "@/components/screens/welcome/welcome-hero";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { useWelcomeViewModel } from "@/features/settings/use-welcome-view-model";
import { Box, Text } from "@/theme/components";

export default function WelcomeScreen() {
  const vm = useWelcomeViewModel();
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (vm.keyboardOpen) scrollRef.current?.scrollToEnd({ animated: true });
  }, [vm.keyboardOpen]);

  return (
    <Box flex={1} backgroundColor="ground" style={{ paddingBottom: vm.insets.bottom }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <Box backgroundColor="welcomeHero" style={{ paddingTop: vm.insets.top }}>
          <WelcomeHero height={vm.heroHeight} />
        </Box>
        <Box
          flex={1}
          backgroundColor="ground"
          overflow="hidden"
          style={{ marginTop: -24, borderTopLeftRadius: 24, borderTopRightRadius: 24 }}
        >
          <ScrollView
            ref={scrollRef}
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingTop: 28, paddingHorizontal: 20, paddingBottom: 24 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Text variant="titleXl" accessibilityRole="header">
              Boas-vindas ao Fastic
            </Text>
            <Text variant="body" color="inkMuted" marginTop="s2">
              Você escolhe um protocolo, acompanha o tempo de jejum e consulta seu histórico.
            </Text>
            <Text variant="bodyStrong" marginTop="s8" marginBottom="s2">
              Como você quer ser chamado?
            </Text>
            <TextField
              value={vm.name}
              onChangeText={vm.setName}
              onSubmitEditing={vm.submit}
              placeholder="Seu nome"
              accessibilityLabel="Como você quer ser chamado?"
              autoComplete="given-name"
              autoCapitalize="words"
              returnKeyType="done"
              maxLength={vm.maxLength}
            />
          </ScrollView>
          <Box paddingHorizontal="s5" paddingTop="s3" paddingBottom="s4">
            <Button label="Continuar" onPress={vm.submit} disabled={!vm.canContinue} block />
          </Box>
        </Box>
      </KeyboardAvoidingView>
    </Box>
  );
}
