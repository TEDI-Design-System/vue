import type { Meta, StoryObj } from '@storybook/vue3-vite';

import TediClosingButton, { type TediClosingButtonIconSize, type TediClosingButtonSize } from './TediClosingButton.vue';

/**
 * <a href="https://www.figma.com/design/jWiRIXhHRxwVdMSimKX2FF/TEDI-READY-(work-in-progress)?node-id=4514-63815&m=dev" target="_BLANK">Figma ↗</a><br/>
 * <a href="https://www.tedi.ee/1ee8444b7/p/30df1b-closing-button" target="_BLANK">Zeroheight ↗</a>
 *
 * The button is named by its `title`, the `close` label ("Sulge" in Estonian, or the text for the locale
 * set with `createTedi` or `TediLabelProvider`), which also shows as a tooltip on hover. To name it after
 * what it closes or removes, pass `aria-label`, or `aria-labelledby` pointing at visible text: the title
 * is then left out, so screen readers read the name once. Do the same when a custom tooltip wraps the
 * button, so the browser's tooltip doesn't double it. A `title` attribute replaces the text and keeps the
 * browser's tooltip.
 *
 * The button is hidden when printing; add the `show-print` class to keep it.
 */
const meta = {
  title: 'Community/Buttons/ClosingButton',
  component: TediClosingButton,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/jWiRIXhHRxwVdMSimKX2FF/TEDI-READY-(work-in-progress)?node-id=4514-63815&m=dev',
    },
  },
  argTypes: {
    size: { control: 'radio', options: ['default', 'small'] },
    iconSize: { control: 'radio', options: [24, 18] },
    color: { control: 'radio', options: ['primary', 'brand', 'white'] },
  },
  args: { size: 'default', iconSize: 24, color: 'primary' },
} satisfies Meta<typeof TediClosingButton>;

export default meta;
type Story = StoryObj<typeof meta>;

const sizes: TediClosingButtonSize[] = ['default', 'small'];

const renderWithArgs: Story['render'] = (args) => ({
  components: { TediClosingButton },
  setup: () => ({ args }),
  template: '<TediClosingButton v-bind="args" />',
});

export const Default: Story = {
  render: renderWithArgs,
};

export const Size: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { TediClosingButton },
    setup: () => ({ sizes }),
    template: `
      <div class="example-list w-50">
        <div
          v-for="(size, index) in sizes"
          :key="size"
          :class="['flex', 'align-items-center', 'padding-14-16', { 'border-bottom': index !== sizes.length - 1 }]"
        >
          <div class="w-50">{{ size }}</div>
          <TediClosingButton :size="size" />
        </div>
      </div>
    `,
  }),
};

const iconSizes: { iconSize: TediClosingButtonIconSize; sizes: TediClosingButtonSize[] }[] = [
  { iconSize: 18, sizes: ['small'] },
  { iconSize: 24, sizes: ['default', 'small'] },
];

export const IconSizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { TediClosingButton },
    setup: () => ({ iconSizes }),
    template: `
      <div class="example-list w-50">
        <div
          v-for="(row, index) in iconSizes"
          :key="row.iconSize"
          :class="['flex', 'align-items-center', 'padding-14-16', { 'border-bottom': index !== iconSizes.length - 1 }]"
        >
          <div class="w-50">{{ row.iconSize }}px</div>
          <div class="flex align-items-center gap-3">
            <TediClosingButton v-for="size in row.sizes" :key="size" :size="size" :icon-size="row.iconSize" />
          </div>
        </div>
      </div>
    `,
  }),
};

export const ColorBrand: Story = {
  args: { color: 'brand' },
  render: renderWithArgs,
};

export const ColorInverted: Story = {
  args: { color: 'white' },
  globals: { backgrounds: { value: 'brand' } },
  render: renderWithArgs,
};
