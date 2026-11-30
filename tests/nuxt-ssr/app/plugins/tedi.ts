import { createTedi, type TediLanguage, type TediTheme } from '@tedi-design-system/vue/tedi';

const languages: TediLanguage[] = ['et', 'en', 'ru'];

// The setup documented in Get started: the server reads the tedi-lang and tedi-theme cookies from the request.
export default defineNuxtPlugin((nuxtApp) => {
  const lang = useCookie<string | undefined>('tedi-lang');
  const locale = languages.find((language) => language === lang.value) ?? 'et';
  const theme = useCookie<TediTheme | undefined>('tedi-theme');
  nuxtApp.vueApp.use(createTedi({ locale, theme: theme.value ?? 'default' }));
});
