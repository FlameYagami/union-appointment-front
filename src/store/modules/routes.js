/**
 * @description 路由拦截状态管理，目前两种模式：all模式与intelligence模式，其中partialRoutes是菜单暂未使用
 */
import { $lodash } from '@/plugin/tool.js';
import { resetRouter } from '@/router/index.js';
import { getRouterList } from '@/utils/routes.js';

const useRoutesStore = defineStore('routes', {
  state: () => ({
    /**
     * 一级菜单值
     */
    tab: {
      data: undefined
    },
    /**
     * 一级菜单
     */
    tabMenu: undefined,
    /**
     * 自定义激活菜单
     */
    activeMenu: {
      data: undefined
    },
    /**
     * 一级菜单
     */
    routes: []
  }),
  getters: {
    getTab: (state) => state.tab,
    getTabMenu: (state) => {
      return state.tab.data
        ? state.routes.find((route) => route.name === state.tab.data)
        : {
            meta: { title: '' },
            redirect: 'NotFound'
          };
    },
    getActiveMenu: (state) => state.activeMenu,
    getRoutes: (state) => state.routes.filter((_route) => _route.meta.hidden !== true),
    getPartialRoutes: (state) => {
      return state.routes.find((route) => route.name === state.tab.data)?.children || [];
    }
  },
  actions: {
    clearRoutes() {
      this.routes = [];
      this.activeMenu = { data: undefined };
    },

    /**
     * @description 设置路由
     * @returns
     */
    async setRoutes() {
      // 从后端 获取路由
      const accessRoutes = await getRouterList();
      // 设置菜单所需路由
      this.routes = $lodash.cloneDeep(accessRoutes);
      // 根据可访问路由重置Vue Router
      await resetRouter(accessRoutes);
    },
    /**
     * @description 修改 activeName
     * @param activeMenu 当前激活菜单
     */
    changeActiveMenu(activeMenu) {
      this.activeMenu.data = activeMenu;
    }
  }
});

export default useRoutesStore;
