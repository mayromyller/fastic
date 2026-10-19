import type { ReactNode } from 'react';
import { Box } from '../theme/components';

interface DockProps {
  children: ReactNode;
  divider?: boolean;
}

// Rodapé fixo com a ação principal da tela.
export function Dock({ children, divider = false }: DockProps) {
  return (
    <Box
      paddingTop="s3"
      paddingHorizontal="s5"
      paddingBottom="s4"
      gap="s1"
      borderTopWidth={divider ? 1 : 0}
      borderTopColor="line"
    >
      {children}
    </Box>
  );
}
