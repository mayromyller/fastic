import { Box, Text } from '../../theme/components';
import { FastingRing } from './fasting-dial';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useActiveFast } from './use-active-fast';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Play, Square, History } from 'lucide-react-native';
import { Pressable, Alert, BackHandler } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState, useCallback } from 'react';
import { useNavigation } from 'expo-router';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

function formatTimeParts(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return {
    h: String(hours).padStart(2, '0'),
    m: String(minutes).padStart(2, '0'),
    s: String(seconds).padStart(2, '0'),
  };
}

function TimeDisplay({ h, m, s }: { h: string; m: string; s: string }) {
  return (
    <Box flexDirection="row" alignItems="baseline">
      <Text variant="heroNumber">{`${h}:${m}`}</Text>
      <Text variant="heroNumber" style={{ fontSize: 32, marginLeft: 2 }}>{`:${s}`}</Text>
    </Box>
  );
}

export function ActiveFastScreen() {
  const { protocolId } = useLocalSearchParams<{ protocolId: string }>();
  const router = useRouter();
  const { protocol, status, progress, remainingMs, startFast, stopFast } = useActiveFast(protocolId);
  const [ended, setEnded] = useState(false);
  const navigation = useNavigation();
  const [isScreenFocused, setIsScreenFocused] = useState(true);

  useEffect(() => {
    const unsub = navigation.addListener('focus', () => setIsScreenFocused(true));
    const unsubBlur = navigation.addListener('blur', () => setIsScreenFocused(false));
    return () => { unsub(); unsubBlur(); };
  }, [navigation]);

  const handleStop = useCallback(() => {
    stopFast();
    setEnded(true);
  }, [stopFast]);

  // Back handler: quando jejum ativo e tela focada, pergunta se quer sair do app
  useEffect(() => {
    if (status !== 'active' || !isScreenFocused) return;

    const onBackPress = () => {
      Alert.alert(
        'Sair da aplicação',
        'Deseja sair da aplicação?',
        [
          { text: 'Não', style: 'cancel' },
          { text: 'Sim', onPress: () => BackHandler.exitApp() },
        ]
      );
      return true;
    };

    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [status, isScreenFocused]);

  const isPreparing = status === 'preparing';
  const isCompleted = status === 'completed' || ended;
  const timeParts = isPreparing
    ? { h: String((protocol?.fastHours as number) || 16).padStart(2, '0'), m: '00', s: '00' }
    : formatTimeParts(remainingMs);
  const ringLabel = isPreparing ? 'PRÓXIMO JEJUM' : isCompleted ? 'ENCERRADO' : 'EM ANDAMENTO';

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Box flex={1} bg="mainBackground" paddingHorizontal="xl" justifyContent="center" alignItems="center">
        <Box position="absolute" top={60} right={24}>
          <PrimaryButton icon={History} onPress={() => router.push('/historico')} variant="compact" />
        </Box>

        <Animated.View
          key={status}
          entering={FadeIn.duration(500)}
          exiting={FadeOut.duration(300)}
        >
          <FastingRing
            progress={progress}
            label={ringLabel}
            timeDisplay={<TimeDisplay h={timeParts.h} m={timeParts.m} s={timeParts.s} />}
            isActive={status === 'active'}
          />
        </Animated.View>

        <Text variant="body" textAlign="center" marginTop="xxl" maxWidth="85%">
          {isCompleted
            ? 'Jejum encerrado. Bom trabalho!'
            : 'Prepare-se para o seu período de jejum. Mantenha-se hidratado.'}
        </Text>

        <Box marginTop="xxl" width="100%">
          {isPreparing && (
            <PrimaryButton label="Começar Jejum" icon={Play} onPress={startFast} />
          )}
          {status === 'active' && (
            <PrimaryButton label="Encerrar Jejum" icon={Square} onPress={handleStop} variant="danger" />
          )}
          {isCompleted && (
            <PrimaryButton label="Encerrado" icon={Square} onPress={() => {}} variant="danger" disabled />
          )}
        </Box>
      </Box>
    </SafeAreaView>
  );
}
