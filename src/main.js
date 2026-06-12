import ElementPlus from 'element-plus';
import zhCn from 'element-plus/dist/locale/zh-cn.mjs';
import Cookies from 'js-cookie';
import { createApp } from 'vue';

import App from '@/App.vue';
import directive from '@/directive/index.js';
import { setupI18n } from '@/i18n/index.js';
import { MountAnywherePlugin } from '@/plugin/mountAnywhere';
import { setupRouter } from '@/router/index.js';
import store from '@/store/index.js';
import 'virtual:svg-icons-register';
import { useSecurity } from '@/utils/hooks/useSecurity.js';
import loadElementIcon from '@/utils/icon/loadElementIcon.js';
import { initVersionCheck } from '@/utils/versionCheck.js';

import '@/assets/styles/global.scss';

initVersionCheck();
export const app = createApp(App);

directive(app);
setupI18n(app);

// 使用element-plus 并且设置全局的大小
app.use(ElementPlus, { locale: zhCn, size: Cookies.get('size') || 'default' });
app.use(store);
app.use(loadElementIcon);
app.use(MountAnywherePlugin);

useSecurity();

setupRouter(app)
  .isReady()
  .then(() => {
    // app.use(MountAnywherePlugin);
    app.mount('#app');
  });
