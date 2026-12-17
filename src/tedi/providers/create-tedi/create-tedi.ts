import type { App } from 'vue';

import { createBreakpoints } from '../breakpoint-provider/breakpoint';
import { createLabels, type TediLabelsOptions, type TediLabelsState } from '../label-provider/labels';
import { createTheme, type TediThemeOptions, type TediThemeState } from '../theme-provider/theme';

/**
 * App-level settings. Each feature (labels, theme, breakpoints) defines its own options and the plugin
 * combines them.
 */
export interface TediOptions extends TediLabelsOptions, TediThemeOptions {
  /**
   * Saves changes in cookies (`tedi-lang`, `tedi-theme`) in the browser, so the server can render the same state on
   * the next request. Turn it off when the app stores the settings itself.
   * @default true
   */
  persist?: boolean;
}

/** The installed plugin. Exposes each feature's state for code outside components (e.g. a router guard). */
export interface TediPlugin extends TediLabelsState, TediThemeState {
  install: (app: App) => void;
}

/**
 * Installs TEDI's app-level settings: `app.use(createTedi({ locale: 'en', theme: 'dark' }))`. Every feature
 * provides its state to the app with its own `InjectionKey`. The state lives in the returned plugin, so in SSR call
 * `createTedi()` once per request (e.g. in a Nuxt plugin): a plugin instance reused across requests shares its state
 * between them. Without the plugin, components use the defaults (Estonian texts, the `default` theme) and keep
 * their own breakpoint listeners.
 *
 * A feature plugs in with a `create<Feature>(options)` that returns `{ state, install }`: spread its `state`
 * into the plugin and call its `install` below.
 */
export const createTedi = (options: TediOptions = {}): TediPlugin => {
  const { persist = true } = options;
  const labels = createLabels(options);
  const breakpoints = createBreakpoints();
  const theme = createTheme(options);
  return {
    ...labels.state,
    ...theme.state,
    install(app) {
      labels.install(app, persist);
      theme.install(app, persist);
      breakpoints.install(app);
    },
  };
};
