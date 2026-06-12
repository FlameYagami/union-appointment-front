import enLocale from 'element-plus/dist/locale/en';
import zhLocale from 'element-plus/dist/locale/zh-cn';
import { createI18n } from 'vue-i18n';

import { CacheKey } from '@/config/cache-key.config.js';
import config from '@/config/index.js';

import en from './locales/en.json';

export { enLocale, zhLocale };

const messages = {
  en: {
    ...en
  },
  zh: {}
};

function getLanguage() {
  return localStorage.getItem(CacheKey.SettingStoreKey)?.language || config.i18n;
}

export const i18n = createI18n({
  legacy: false,
  locale: getLanguage(),
  fallbackLocale: 'zh',
  messages
});

export function setupI18n(app) {
  app.use(i18n);
  return i18n;
}

export function translate(message) {
  if (!message) {
    return '';
  }
  return [getLanguage(), 'vabI18n', message].reduce((o, k) => (o || {})[k], messages) || message;
}
