import NProgress from 'nprogress';

import config from '@/config/index.js';
import { noLoginRequiredRoutePathList, notLayoutRoutes } from '@/config/router.config.js';
import { initTrustedTime } from '@/hooks/trustedTime/index';
import { LAYOUT } from '@/meta/system.js';
import { eventBus } from '@/plugin/mitter.js';
import { $modal } from '@/plugin/modal.js';
import router from '@/router/index.js';
import useRoutesStore from '@/store/modules/routes.js';
import useSettingsStore from '@/store/modules/settings.js';
import useTabsStore from '@/store/modules/tabs.js';
import useUserStore from '@/store/modules/user.js';
import authUtils from '@/utils/auth.js';
import { useAdditionalInformation } from '@/utils/hooks/useAdditionalInformation.js';
import { abortRequestOnSwitchRoute } from '@/utils/network/request.js';
import { getRouterRedirect, toLoginRoute } from '@/utils/routes.js';
import 'nprogress/nprogress.css';

export const setupPermissions = () => {
  NProgress.configure({ showSpinner: false });

  router.beforeEach(async (to, from, next) => {
    const userStore = useUserStore();
    const routesStore = useRoutesStore();
    const { roleLabels } = storeToRefs(userStore);
    const { getInfo, logOut } = userStore;
    const { setRoutes } = routesStore;

    initTrustedTime();

    NProgress.start();
    // 请求带有 redirect 重定向时，登录自动重定向到该地址
    if (to.name !== 'Login' && to.query.redirect) {
      next(to.query.redirect);
      return;
    }

    if (authUtils.getToken()) {
      /* has token*/
      if (to.path === '/login') {
        next({ path: '/' });
        NProgress.done();
        return;
      }

      if (!roleLabels.value?.length) {
        try {
          const { roleId: userRoleId } = await getInfo();
          await setRoutes(userRoleId);

          if (to.name === 'NotFound') {
            next({ path: to.path, query: to.query });
            return;
          }

          /** replace: true 表示 本次操作后，不能通过浏览器后退按钮，返回前一个路由 **/
          to.name === 'NotFound' ? next({ path: to.path, query: to.query }) : next({ ...to, replace: true });
        } catch (err) {
          console.error(err);
          await logOut();
          next(toLoginRoute(true));
        }
      } else {
        to.name === 'NotFound' ? next('/') : next();
      }
    } else {
      // 没有token
      if (noLoginRequiredRoutePathList.indexOf(to.path) !== -1) {
        // 在免登录白名单，直接进入
        next();
      } else {
        // 否则全部重定向到登录页
        config.recordRoute ? next(`/login?redirect=${to.fullPath}`) : next({ name: 'Login' });
        NProgress.done();
      }
    }
  });

  router.beforeResolve((to, from, next) => {
    abortRequestOnSwitchRoute();
    next();
  });

  router.afterEach((to) => {
    const toRoute = getRouterRedirect(to);
    if (authUtils.getToken() && toRoute.name !== 'Login') {
      useAdditionalInformation();
    }
    const { theme } = storeToRefs(useSettingsStore());
    const defaultTheme = useSettingsStore().getDefaultTheme();
    const { setTabActive, addVisitedRoute } = useTabsStore();
    /**
     * 切换布局
     * 防止 前往不在布局组件中的页面时 切换布局组件
     */
    if (!notLayoutRoutes.includes(to.name)) {
      const oldLayout = theme.value.layout;
      if (to.meta?.layout === LAYOUT.COLUMN.code) {
        if (theme.value.layout !== LAYOUT.COLUMN.code) {
          theme.value.layout = LAYOUT.COLUMN.code;
        }
      } else if (to.meta?.layout === LAYOUT.COMPREHENSIVE.code) {
        if (theme.value.layout !== LAYOUT.COMPREHENSIVE.code) {
          theme.value.layout = LAYOUT.COMPREHENSIVE.code;
        }
      } else if (to.meta?.layout === LAYOUT.VERTICAL.code) {
        if (theme.value.layout !== LAYOUT.VERTICAL.code) {
          theme.value.layout = LAYOUT.VERTICAL.code;
        }
      } else if (to.meta?.layout === LAYOUT.HORIZONTAL.code) {
        if (theme.value.layout !== LAYOUT.HORIZONTAL.code) {
          theme.value.layout = LAYOUT.HORIZONTAL.code;
        }
      } else if (to.meta?.layout === LAYOUT.COMMON.code) {
        if (theme.value.layout !== LAYOUT.COMMON.code) {
          theme.value.layout = LAYOUT.COMMON.code;
          theme.value.showTabs = true;
        }
      } else if (to.meta?.layout === LAYOUT.FLOAT.code) {
        if (theme.value.layout !== LAYOUT.FLOAT.code) {
          theme.value.layout = LAYOUT.FLOAT.code;
        }
      } else if (to.meta?.layout === LAYOUT.FULL_SCREEN.code) {
        if (theme.value.layout !== LAYOUT.FULL_SCREEN.code) {
          theme.value.layout = LAYOUT.FULL_SCREEN.code;
        }
      } else if (theme.value.layout !== defaultTheme?.layout) {
        theme.value.layout = defaultTheme?.layout || config.layout;
      }

      if (oldLayout !== theme.value.layout) {
        eventBus.$pub('toggle-layouts', {
          from: oldLayout,
          to: theme.value.layout
        });
        eventBus.$sub('toggle-layouts-complete', (layout) => {
          if (layout === theme.value.layout) {
            $modal.closeLoading('toggle-layouts');
          }
          eventBus.$unsub('toggle-layouts-complete');
        });
      }
    }

    NProgress.done();
    addVisitedRoute(to);
    setTabActive(to);
  });
};
