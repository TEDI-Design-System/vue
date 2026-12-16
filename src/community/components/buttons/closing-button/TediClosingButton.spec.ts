import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { createSSRApp, h, nextTick, ref, type Ref } from 'vue';
import { renderToString } from 'vue/server-renderer';

import { createTedi } from '../../../../tedi/providers/create-tedi';
import TediClosingButton from './TediClosingButton.vue';

const icon = (wrapper: ReturnType<typeof mount>) => wrapper.find('[data-name="icon"]');

describe('TediClosingButton', () => {
  it('renders a close button with the default size and colour', () => {
    const wrapper = mount(TediClosingButton);

    expect(wrapper.element.tagName).toBe('BUTTON');
    expect(wrapper.attributes('type')).toBe('button');
    expect(wrapper.attributes('data-name')).toBe('closing-button');
    expect(wrapper.classes()).toEqual([
      'tedi-closing-button',
      'tedi-closing-button--default',
      'tedi-closing-button--color-primary',
      'no-print',
    ]);
    expect(icon(wrapper).text()).toBe('close');
    expect(icon(wrapper).classes()).toEqual(expect.arrayContaining(['tedi-icon--size-24', 'tedi-icon--color-inherit']));
    expect(icon(wrapper).attributes('aria-hidden')).toBe('true');
  });

  it('keeps the defaults when the props are passed as undefined', () => {
    const wrapper = mount(TediClosingButton, { props: { size: undefined, iconSize: undefined, color: undefined } });

    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['tedi-closing-button--default', 'tedi-closing-button--color-primary']),
    );
    expect(icon(wrapper).classes()).toContain('tedi-icon--size-24');
  });

  it('renders the small size with the 24px icon', () => {
    const wrapper = mount(TediClosingButton, { props: { size: 'small' } });

    expect(wrapper.classes()).toContain('tedi-closing-button--small');
    expect(wrapper.classes()).not.toContain('tedi-closing-button--default');
    expect(icon(wrapper).classes()).toContain('tedi-icon--size-24');
  });

  it.each(['default', 'small'] as const)('renders only the small size for the 18px icon when size is %s', (size) => {
    const wrapper = mount(TediClosingButton, { props: { size, iconSize: 18 } });

    expect(wrapper.classes()).toContain('tedi-closing-button--small');
    expect(wrapper.classes()).not.toContain('tedi-closing-button--default');
    expect(icon(wrapper).classes()).toContain('tedi-icon--size-18');
  });

  it.each(['primary', 'brand', 'white'] as const)('renders the %s colour', (color) => {
    const wrapper = mount(TediClosingButton, { props: { color } });

    expect(wrapper.classes()).toContain(`tedi-closing-button--color-${color}`);
  });

  describe('label', () => {
    it('names the button once, through the title, with the built-in close text', () => {
      const wrapper = mount(TediClosingButton);

      expect(wrapper.attributes('title')).toBe('Sulge');
      expect(wrapper.attributes('aria-label')).toBeUndefined();
      expect(wrapper.element).toHaveAccessibleName('Sulge');
    });

    it('uses the app locale set with createTedi', () => {
      const wrapper = mount(TediClosingButton, { global: { plugins: [createTedi({ locale: 'en', persist: false })] } });

      expect(wrapper.element).toHaveAccessibleName('Close');
    });

    it('follows a locale change', async () => {
      const tedi = createTedi({ persist: false });
      const wrapper = mount(TediClosingButton, { global: { plugins: [tedi] } });

      tedi.setLocale('ru');
      await nextTick();

      expect(wrapper.element).toHaveAccessibleName('Закрыть');
    });

    it('uses the app text when createTedi overrides close', () => {
      const tedi = createTedi({ persist: false, labels: { close: 'Sulge aken' } });
      const wrapper = mount(TediClosingButton, { global: { plugins: [tedi] } });

      expect(wrapper.element).toHaveAccessibleName('Sulge aken');
    });

    it('lets a consumer title replace the built-in text', () => {
      const wrapper = mount(TediClosingButton, { attrs: { title: 'Eemalda' } });

      expect(wrapper.attributes('title')).toBe('Eemalda');
      expect(wrapper.attributes('aria-label')).toBeUndefined();
      expect(wrapper.element).toHaveAccessibleName('Eemalda');
    });

    it('drops the title when the consumer names the button with aria-label', () => {
      const wrapper = mount(TediClosingButton, { attrs: { 'aria-label': 'Eemalda filter' } });

      expect(wrapper.attributes('title')).toBeUndefined();
      expect(wrapper.element).toHaveAccessibleName('Eemalda filter');
      expect(wrapper.element).not.toHaveAccessibleDescription();
    });

    it('moves the default to aria-label next to aria-labelledby, so the title is not read as a description', () => {
      const wrapper = mount(
        () =>
          h('div', [
            h('span', { id: 'filter-chip' }, 'Tallinn'),
            h(TediClosingButton, { 'aria-labelledby': 'filter-chip' }),
          ]),
        { attachTo: document.body },
      );
      const button = wrapper.find('button');

      expect(button.attributes('title')).toBeUndefined();
      expect(button.attributes('aria-label')).toBe('Sulge');
      expect(button.element).toHaveAccessibleName('Tallinn');
      expect(button.element).not.toHaveAccessibleDescription();

      wrapper.unmount();
    });

    it('falls back to the default when aria-labelledby matches no element', () => {
      const wrapper = mount(TediClosingButton, {
        attrs: { 'aria-labelledby': 'missing-chip' },
        attachTo: document.body,
      });

      expect(wrapper.element).toHaveAccessibleName('Sulge');

      wrapper.unmount();
    });

    it('drops and restores the title when aria-label is added and removed after mount', async () => {
      // aria-label arrives after mount, so the title has to follow the attrs, not read them once at setup.
      const consumerAttrs: Ref<Record<string, string>> = ref({});
      const wrapper = mount(() => h(TediClosingButton, consumerAttrs.value));

      consumerAttrs.value = { 'aria-label': 'Eemalda filter' };
      await nextTick();
      expect(wrapper.attributes('title')).toBeUndefined();

      consumerAttrs.value = {};
      await nextTick();
      expect(wrapper.attributes('title')).toBe('Sulge');
    });

    it('keeps a consumer aria-describedby as the description', () => {
      const wrapper = mount(
        () =>
          h('div', [
            h('span', { id: 'alert-title' }, 'Salvestatud'),
            h(TediClosingButton, { 'aria-describedby': 'alert-title' }),
          ]),
        { attachTo: document.body },
      );
      const button = wrapper.find('button').element;

      expect(button).toHaveAccessibleName('Sulge');
      expect(button).toHaveAccessibleDescription('Salvestatud');

      wrapper.unmount();
    });
  });

  describe('attributes', () => {
    it('calls a click listener', async () => {
      const onClick = vi.fn();
      const wrapper = mount(TediClosingButton, { attrs: { onClick } });

      await wrapper.trigger('click');

      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('lets the consumer change the button type', () => {
      const wrapper = mount(TediClosingButton, { attrs: { type: 'submit' } });

      expect(wrapper.attributes('type')).toBe('submit');
    });

    it('adds consumer classes to its own, so show-print can undo no-print', () => {
      const wrapper = mount(TediClosingButton, { attrs: { class: 'show-print' } });

      expect(wrapper.classes()).toEqual(expect.arrayContaining(['tedi-closing-button', 'no-print', 'show-print']));
    });
  });

  it('renders the label on the server', async () => {
    const app = createSSRApp(TediClosingButton);
    app.use(createTedi({ locale: 'en', persist: false }));

    const html = await renderToString(app);

    expect(html).toContain('title="Close"');
    expect(html).toContain(
      'class="tedi-closing-button tedi-closing-button--default tedi-closing-button--color-primary no-print"',
    );
  });
});
