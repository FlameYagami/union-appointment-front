/**
 * @description tabsBar标签页逻辑，如无必要请勿修改
 */
import settingConfig from '@/config/setting.config.js';
import router from '@/router/index.js';
import useAppKeepAliveStore from '@/store/modules/keep-alive.js';
import { getTabKeyByRoute, handleTabs } from '@/utils/routes.js';

const useTabsStore = defineStore('tabs', {
  state: () => ({
    /** @type {CustomRouteRecord[]} */
    visitedRoutes: [],
    activeTabKey: ''
  }),
  getters: {
    getTabActive: (state) => state.activeTabKey,
    getVisitedRoutes: (state) => state.visitedRoutes.filter((route) => route.name !== 'Login')
  },
  actions: {
    /**
     * @description 设置当前标签页 若多开标签则为fullPath
     * @param tab
     */
    setTabActive(tab) {
      this.activeTabKey = getTabKeyByRoute(tab);
    },
    /**
     * @description 添加标签页
     * @param {*} route
     * @param insertFirst - 往首位插入
     * @returns
     */
    addVisitedRoute(route, insertFirst) {
      const addRoute = handleTabs(route);
      if (!addRoute) return;
      const tabKey = addRoute.tabKey;
      const target = this.visitedRoutes.find((item) => item.tabKey === tabKey);
      if (target) {
        target.meta.dynamicNewTab
          ? Object.assign(target, addRoute, { tabKey, meta: target.meta })
          : Object.assign(target, addRoute, { tabKey });
      } else {
        /* 不可关闭的页签往首位插入 */
        insertFirst
          ? this.visitedRoutes.unshift({ ...addRoute, tabKey })
          : this.visitedRoutes.push({ ...addRoute, tabKey });
      }

      return addRoute;
    },
    /**
     * @description 删除当前标签页
     * @param {string} param.tabKey 要关闭的的页签的tabKey
     * @param {CustomRouteRecord} param.to 要前往的路由
     * @returns
     */
    delVisitedRoute(param = {}) {
      let tabKey = param.tabKey;
      let toTab = param.to;
      const curRoute = router.currentRoute.value;
      const curTabKey = getTabKeyByRoute(curRoute);
      tabKey = tabKey || curTabKey;

      const deleteTabIndex = this.visitedRoutes.findIndex((r) => r.tabKey === tabKey);
      if (deleteTabIndex === -1) return;
      // 关闭的是当前tab才会跳转
      if (tabKey === curTabKey) {
        if (!toTab) {
          const toTabIndex = deleteTabIndex === this.visitedRoutes.length - 1 ? deleteTabIndex - 1 : deleteTabIndex + 1;
          toTab = this.visitedRoutes[toTabIndex];
        }
        toTab ? router.push(toTab) : router.push('/');
      }

      this.visitedRoutes.splice(deleteTabIndex, 1);
      useAppKeepAliveStore().removeKeepAliveInclude(tabKey);
    },
    /**
     * @description 删除当前标签页以外其它全部标签页
     * @param {*} tab
     * @returns
     */
    async delOthersVisitedRoutes(tab) {
      const tabKey = getTabKeyByRoute(tab);
      /* 若当前页签不是激活页签则需要跳转到当前页签 */
      if (this.activeTabKey !== tabKey) {
        await router.push({ name: tab.name, query: tab.query, params: tab.params });
      }
      const removeKeepAliveKeyList = [];
      this.visitedRoutes = this.visitedRoutes.filter((_tab) => {
        const res = _tab.meta.noClosable || _tab.tabKey === tabKey;
        if (!res) removeKeepAliveKeyList.push(_tab.tabKey);
        return res;
      });
      useAppKeepAliveStore().removeKeepAliveInclude(removeKeepAliveKeyList);
    },
    /**
     * @description 删除当前标签页左边全部标签页
     * @param {*} tab
     * @returns
     */
    async delLeftVisitedRoutes(tab) {
      let pushRoute = null;
      let found = false;
      const removeKeepAliveKeyList = [];
      const tabKey = getTabKeyByRoute(tab);
      const result = this.visitedRoutes.filter((_tab) => {
        if (_tab.tabKey === tabKey) found = true;
        if (!found && _tab.tabKey === this.activeTabKey) {
          pushRoute = { name: tab.name, query: tab.query, params: tab.params };
        }
        const res = _tab.meta.noClosable || found;
        if (!res) removeKeepAliveKeyList.push(_tab.tabKey);
        return res;
      });
      /* 若激活页签在当前页签的左侧则需要跳转到当前页签 */
      if (pushRoute) await router.push(pushRoute);
      this.visitedRoutes = result;
      useAppKeepAliveStore().removeKeepAliveInclude(removeKeepAliveKeyList);
    },
    /**
     * @description 删除当前标签页右边全部标签页
     * @param {*} tab
     * @returns
     */
    async delRightVisitedRoutes(tab) {
      let pushRoute = null;
      let found = false;
      const removeKeepAliveKeyList = [];
      const tabKey = getTabKeyByRoute(tab);
      const result = this.visitedRoutes.filter((_tab) => {
        const close = found;
        if (_tab.tabKey === tabKey) found = true;
        if (found && _tab.tabKey === this.activeTabKey) {
          pushRoute = { name: tab.name, query: tab.query, params: tab.params };
        }
        const res = _tab.meta.noClosable || !close;
        if (!res) removeKeepAliveKeyList.push(_tab.tabKey);
        return res;
      });
      /* 若激活页签在当前页签的右侧则需要跳转到当前页签 */
      if (pushRoute) await router.push(pushRoute);
      this.visitedRoutes = result;
      useAppKeepAliveStore().removeKeepAliveInclude(removeKeepAliveKeyList);
    },
    /**
     * @description 删除全部标签页
     * @returns
     */
    delAllVisitedRoutes() {
      this.visitedRoutes = this.visitedRoutes.filter((_tab) => _tab.meta.noClosable);
      useAppKeepAliveStore().clearIncludeList();
    },
    clearAllVisitedRoutes() {
      this.visitedRoutes = [];
      useAppKeepAliveStore().clearIncludeList();
    },
    /**
     * @description 设置标签页标题
     * @param {string} tabKey - 标签的名称
     * @param {function | string} title - 设置的标签标题
     */
    setTabTitle(tabKey, title) {
      const tab = this.visitedRoutes.find((tab) => tab.tabKey === tabKey);
      if (!tab) return;
      const _title =
        typeof title === 'function'
          ? title(tab.meta.rawTitle || tab.meta.title, tab, settingConfig.tabTitleSeparator)
          : title;

      if (!tab.meta.rawTitle) {
        tab.meta.rawTitle = tab.meta.title;
      }

      tab.meta.title = Array.isArray(_title) ? _title.join(settingConfig.tabTitleSeparator) : _title;
    }
  }
});

export default useTabsStore;
