import { createTedi, type TediLanguage } from '@tedi-design-system/vue/tedi';

const languages: TediLanguage[] = ['et', 'en', 'ru'];

// The setup documented in Get started: the server reads the tedi-lang cookie from the request.
export default defineNuxtPlugin((nuxtApp) => {
  const lang = useCookie<string | undefined>('tedi-lang');
  const locale = languages.find((language) => language === lang.value) ?? 'et';
  nuxtApp.vueApp.use(createTedi({ locale }));
});
