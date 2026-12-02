declare module 'nuxt/schema' {
  interface RouteRuleConfigExtensions {
    proxy?: string | { to: string };
  }
}

const apiProxy = process.env.API_PROXY_TARGET || 'http://127.0.0.1:4000';

export default defineNuxtConfig({
  modules: ['@nuxtjs/i18n', '@pinia/nuxt'],
  css: ['~/assets/css/main.css'],
  routeRules: {
    '/api/**': { proxy: `${apiProxy}/api/**` },
  },
  app: {
    head: {
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600&family=Outfit:wght@400;500&family=Syne:wght@700;800&display=swap',
        },
      ],
    },
    pageTransition: { name: 'page', mode: 'out-in' },
  },
  i18n: {
    defaultLocale: 'id',
    locales: [
      { code: 'id', file: 'id.json' },
      { code: 'en', file: 'en.json' },
    ],
    strategy: 'prefix_except_default',
    detectBrowserLanguage: false,
    lazy: true,
    langDir: 'i18n',
  },
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || '/api/v1',
    },
  },
  typescript: { strict: true },
});
