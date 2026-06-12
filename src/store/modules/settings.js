import { useCssVar } from '@vueuse/core';

import vab_blue_variables from '@/assets/styles/variables/vab-blue-variables.module.scss';
import vab_green_variables from '@/assets/styles/variables/vab-green-variables.module.scss';
import vab_purple_variables from '@/assets/styles/variables/vab-purple-variables.module.scss';
import { CacheKey } from '@/config/cache-key.config.js';
import config from '@/config/index.js';
import { $CACHE } from '@/plugin/cache.js';

const scssVars = {
  vab_blue_variables,
  vab_green_variables,
  vab_purple_variables
};

function _getDefaultTheme() {
  return {
    oldLayout: config.layout,
    layout: config.layout,
    themeName: config.themeName,
    background: config.background,
    columnStyle: config.columnStyle,
    fixedHeader: config.fixedHeader,
    foldSidebar: config.foldSidebar,
    menuWidth: config.menuWidth,
    showProgressBar: config.showProgressBar,
    showTabs: config.showTabs,
    showTabsIcon: config.showTabsIcon,
    showLanguage: config.showLanguage,
    showRefresh: config.showRefresh,
    showSearch: config.showSearch,
    showTheme: config.showTheme,
    showNotice: config.showNotice,
    showFullScreen: config.showFullScreen,
    showThemeSetting: config.showThemeSetting,
    showPageTransition: config.showPageTransition,
    showLock: config.showLock,
    tabsBarStyle: config.tabsBarStyle,
    showFooter: config.showFooter
  };
}

const useSettingsStore = defineStore('settings', {
  state: () => ({
    theme: _getDefaultTheme(),
    device: 'desktop',
    collapse: config.foldSidebar,
    language: config.i18n,
    lock: false,
    logo: config.logo,
    title: config.title,
    /** 平台 管理端、用户端 **/
    platform: 'admin',
    fullScreen: false,
    adminWatermark: false
  }),
  getters: {
    getTheme: (state) => state.theme,
    getDevice: (state) => state.device,
    getCollapse: (state) => state.collapse,
    getLanguage: (state) => state.language,
    getLock: (state) => state.lock,
    getLogo: (state) => state.logo,
    getTitle: (state) => state.title,
    getPlatform: (state) => state.platform
  },
  actions: {
    /**
     * @param {object?} theme
     */
    setDefaultTheme(theme) {
      const newTheme = theme || $CACHE.localStorageCache.getJSON(CacheKey.DefaultThemeKey) || _getDefaultTheme();
      $CACHE.localStorageCache.setJSON(CacheKey.DefaultThemeKey, newTheme);
    },
    getDefaultTheme() {
      return $CACHE.localStorageCache.getJSON(CacheKey.DefaultThemeKey);
    },
    resetTheme() {
      this.theme = _getDefaultTheme();
      this.setDefaultTheme(_getDefaultTheme());
      this.updateTheme();
    },
    updateTheme() {
      const index = this.theme.themeName.indexOf('-');
      const themeName = this.theme.themeName.substring(0, index) || 'blue';

      let variables = scssVars[`vab_${themeName}_variables`];

      if (variables.default) variables = variables.default;

      Object.keys(variables).forEach((key) => {
        if (key.startsWith('vab-')) {
          useCssVar(key.replace('vab-', '--el-'), ref(null)).value = variables[key];
        }
      });

      const menuBackground = this.theme.themeName.split('-')[1] || this.theme.themeName;
      document.getElementsByTagName('body')[0].className = `vab-theme-${menuBackground}`;

      if (this.theme.background !== 'none') {
        document.getElementsByTagName('body')[0].classList.add(this.theme.background);
      }

      const el = ref(null);
      if (this.theme.menuWidth && this.theme.menuWidth.endsWith('px')) {
        useCssVar('--el-left-menu-width', el).value = this.theme.menuWidth;
      } else {
        useCssVar('--el-left-menu-width', el).value = '266px';
      }
    },
    toggleCollapse() {
      this.collapse = !this.collapse;
    },
    toggleDevice(device) {
      this.device = device;
    },
    openSideBar() {
      this.collapse = false;
    },
    foldSideBar() {
      this.collapse = true;
    },
    changeLanguage(language) {
      this.language = language;
    },
    handleLock() {
      this.lock = true;
    },
    handleUnLock() {
      this.lock = false;
    },
    changeFullScreen(val) {
      this.fullScreen = val;
    },
    changeAdminWatermark(val) {
      this.adminWatermark = val;
    }
  },
  persist: {
    key: CacheKey.SettingStoreKey,
    storage: localStorage,
    pick: ['theme', 'collapse', 'language', 'lock', 'platform', 'fullScreen']
  }
});

export default useSettingsStore;
