import { useState } from 'react';
import { useRouter } from 'expo-router';

export function useProtocolSelection() {
  const [selectedId, setSelectedId] = useState<string>('protocol-2');
  const router = useRouter();

  const selectProtocol = (protocolId: string) => {
    setSelectedId(protocolId);
  };

  const startFast = () => {
    router.push({ pathname: '/jejum-ativo', params: { protocolId: selectedId } });
  };

  return { selectedId, selectProtocol, startFast };
}
