import {
  createBox,
  createText,
  createRestyleComponent,
  createVariant,
  VariantProps,
} from '@shopify/restyle';
import type { ComponentProps } from 'react';
import { Theme } from './theme';

export const Box = createBox<Theme>();
export const Text = createText<Theme>();

export const Card = createRestyleComponent<
  VariantProps<Theme, 'cardVariants'> & ComponentProps<typeof Box>,
  Theme
>([createVariant({ themeKey: 'cardVariants' })], Box);
