<script setup lang="ts">
import { computed, useAttrs } from 'vue';

import { TediIcon } from '../../../../tedi/components/base/icon';
import { useTediLabels } from '../../../../tedi/providers/label-provider';

import './closing-button.scss';

export type TediClosingButtonSize = 'default' | 'small';
export type TediClosingButtonIconSize = 18 | 24;
export type TediClosingButtonColor = 'primary' | 'brand' | 'white';

export interface TediClosingButtonProps {
  /**
   * Size of the button.
   * @default 'default'
   */
  size?: TediClosingButtonSize;
  /**
   * Size of the icon in pixels. The design has the 18px icon only in the small button, so `18` renders the
   * small size whatever `size` says.
   * @default 24
   */
  iconSize?: TediClosingButtonIconSize;
  /**
   * Colour of the button. `white` is for brand-coloured and dark backgrounds.
   * @default 'primary'
   */
  color?: TediClosingButtonColor;
}

defineOptions({ name: 'TediClosingButton' });

const { size = 'default', iconSize = 24, color = 'primary' } = defineProps<TediClosingButtonProps>();

const attrs = useAttrs();
const { t } = useTediLabels();

// The label is rendered once (react#1136, angular#900): as the title, which names the button and shows on
// hover. A title that doesn't give the name becomes the description, read after it, so it is left out when
// the consumer names the button. Next to aria-labelledby the default moves to aria-label, as in
// TediScrollFade: aria-labelledby takes precedence, browsers use the aria-label when its id matches no
// element, and an aria-label is never a description. A consumer's own title falls through and replaces this one.
const labelAttrs = computed(() => {
  if (attrs['aria-label']) return {};
  return attrs['aria-labelledby'] ? { 'aria-label': t('close') } : { title: t('close') };
});

const classes = computed(() => [
  'tedi-closing-button',
  `tedi-closing-button--${iconSize === 18 ? 'small' : size}`,
  `tedi-closing-button--color-${color}`,
  'no-print',
]);
</script>

<template>
  <button data-name="closing-button" type="button" :class="classes" v-bind="labelAttrs">
    <TediIcon name="close" :size="iconSize" color="inherit" />
  </button>
</template>
