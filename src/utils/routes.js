import qs from 'qs';

import { getRouters } from '@/api/menu.js';
import config from '@/config/index.js';
import { isDevelopment } from '@/config/net.config.js';
import { dynamicNewTabRouteNameList, routeLayoutMap } from '@/config/router.config.js';
import { MENU_TYPE } from '@/meta/system.js';
import { hasPermi, isSuperAdmin } from '@/plugin/auth.js';
import { $lodash } from '@/plugin/tool.js';
import router, { asyncRoutes, constantRoutes, currentRoute, devRoutes } from '@/router/index.js';
import { toCamelCase } from '@/utils/index.js';
import { paramToStr } from '@/utils/tool/tool.js';
import { isExternal, isObjectBy } from '@/utils/validate.js';

const { recordRoute } = config;

/**
 * 根据path路径获取matched
 * @param routes 菜单routes
 * @param path 路径
 * @returns {*} matched
 */
export function handleMatched(routes, path) {
  return routes
    .filter((route) => (route?.childrenPathList || []).indexOf(path) > -1)
    .flatMap((route) => {
      if (route.children?.length) {
        /* 当有多个子路由且都是隐藏状态时 隐藏面包屑第一个子路由 */
        const allRouteHidden = route.children.every((item) => item.meta.hidden);
        if (route.children?.length > 1 && allRouteHidden) {
          route.children[0].meta.breadcrumbHidden = true;
        }
        return [route, ...handleMatched(route.children, path)];
      }
      return [route];
    });
}

/**
 * 生成单个多标签元素，可用于同步/异步添加多标签
 * @param tag route页信息
 */
export function handleTabs(tag) {
  let parentIcon = null;
  if ('matched' in tag) {
    for (let i = tag.matched.length - 2; i >= 0; i--) {
      if (!parentIcon && tag.matched[i].meta.icon) parentIcon = tag.matched[i].meta.icon;
    }
  }
  if (!parentIcon) parentIcon = 'menu-line';
  // const path = getTabKeyByRoute(tag);
  if (tag.name && tag.meta.tabHidden !== true) {
    return {
      tabKey: getTabKeyByRoute(tag),
      path: tag.path,
      fullPath: tag.fullPath,
      query: 'query' in tag ? tag.query : {},
      params: 'params' in tag ? tag.params : {},
      name: tag.name,
      parentIcon,
      meta: { ...tag.meta }
    };
  }
}

/**
 * 根据当前route获取tabKey
 * @param {CustomRouteRecord} route 当前路由
 * @returns {string | null}
 */
export function getTabKeyByRoute(route) {
  if (!route) return null;
  if (route.tabKey) return route.tabKey;

  const fullName = route.fullPath
    ? `${route.name}?${route.fullPath.split('?')[1]}`
    : route?.query && Object.keys(route.query).length
      ? `${route.name}?${qs.stringify(route.query)}`
      : route.name;

  return route.meta?.dynamicNewTab ? fullName : route.name;
}

/**
 * 根据当前route获取激活菜单
 * @param route
 * @returns {string}
 */
export function getRouteActiveName(route) {
  return !!route?.meta?.activeMenu ? route.meta.activeMenu : route.name;
}

/**
 * 获取路由的激活路由
 * @param route
 * @returns {*}
 */
function getActiveMenu(route) {
  if (!route.name) {
    console.error('name 属性不能为空');
    return;
  }
  const paramsStr = paramToStr(route.params, '/', '/', ':');
  const queryStr = paramToStr(route.query);
  let result = route.name;
  if (paramsStr) result += paramsStr;
  if (queryStr) result += queryStr;
  return result;
}

/**
 * 获取当前跳转登录页的Route
 * @param {boolean?} needReturnPath 是否需要返回路径
 */
export function toLoginRoute(needReturnPath) {
  const currentPath = unref(currentRoute).fullPath;
  const loginRoute = {
    name: 'Login',
    replace: true
  };
  if (recordRoute && currentPath !== '/') {
    loginRoute.query = { redirect: currentPath };
  }

  return needReturnPath ? loginRoute : router.push(loginRoute);
}

/**
 * 获取路由中所有的Name
 * @param routes 路由数组
 * @returns {*} Name数组
 */
export function getNames(routes) {
  return routes.flatMap((route) => {
    const names = [];
    if (route.name) names.push(route.name);
    if (route.children) names.push(...getNames(route.children));
    return names;
  });
}

/**
 * 获取route 根据 path
 * @param obj 路由
 */
export function getRouteByPath(obj) {
  const routes = router.getRoutes();
  return routes.find((item) => item.name === obj.name || item.path === obj.path);
}

const routeMap = new Map();

export async function getRouterList() {
  try {
    const res = await getRouters();
    const filData = formatRoutes(res.data);
    const routeData = [...asyncRoutes, ...constantRoutes, ...filData];

    /** 只有【开发模式】的【超管】才有的路由 **/
    if (isDevelopment && isSuperAdmin()) {
      const testRoutes = await getDevTestRoutes();
      devRoutes.forEach((devRoute) => {
        if (devRoute.target) {
          const curRoute = routeData.find((r) => r.name === devRoute.target);
          if (curRoute && devRoute?.list?.length > 0) {
            if (curRoute.children?.length > 0) {
              curRoute.children.push(...devRoute.list);
            } else {
              curRoute.children = [...devRoute.list];
            }
          }
        } else {
          routeData.push(devRoute);
        }
      });

      /** 只有【开发环境】的【超管】才有的【测试路由】   */
      testRoutes?.length > 0 && routeData.push(testRoutes);
    }

    return configureRoutes(routeData);
  } catch (err) {
    console.error(err);
  }
}

/**
 * 将接口数据中的路由过滤出来, 并将其转化为标准路由数据
 * @param routes
 * @param parentRoute
 * @param _topPathList
 * @returns {*[]}
 */
const i = 0;

function formatRoutes(routes, parentRoute = {}, _topPathList = []) {
  return routes.reduce((acc, item) => {
    const topPathList = [..._topPathList];
    /* 通用权限目录 以及所有按钮权限 都 不参与过滤 */
    if (item.id === '1001000000000000000' || item.type === MENU_TYPE.BUTTON.code) return acc;

    // 设置外链跳转方式
    if (isExternal(item.path)) item.target = '_blank';

    const obj = {
      path: item.path,
      name: createRouteNameBy(item, topPathList),
      component: item.component,
      meta: {
        title: item.name,
        activeMenu: item.activeName,
        noKeepAlive: !item.keepAlive,
        icon: item.icon || parentRoute.icon || '',
        hidden: item.hidden,
        disabled: item.disabled,
        type: item.type,
        parentId: item.parentId,
        id: item.id
      }
    };

    /* 设置最外层的路由 */
    if (item.parentId === '1000000000000000000') {
      obj.path = '/' + (item.path === '/' ? '' : item.path);
    }

    obj.component = generateViewLoader(obj.component, item);
    topPathList.push(obj.path);

    if (!!item.children && !!item.children.length) {
      obj.children = formatRoutes(
        item.children,
        {
          ...item,
          children: null
        },
        topPathList
      );
    }

    routeMap.set(item.id, {
      name: obj.name,
      path: obj.path,
      activeName: obj.meta.activeName,
      id: obj.meta.id,
      type: obj.meta.type,
      parentId: obj.meta.parentId
    });

    acc.push(obj);
    return acc;
  }, []);
}

/**
 * @description 给路由添加配置
 * @param routes 路由
 * @param baseUrl 基础路径
 * @param parentRoute
 * @returns {[]}
 */
export function configureRoutes(routes, baseUrl = '/', parentRoute = null) {
  return routes
    .flatMap((route) => (baseUrl !== '/' && route.children && route.meta.levelHidden ? [...route.children] : route))
    .map((_route) => {
      const route = $lodash.cloneDeep({ ..._route });
      /* 设置路径 */
      if (route.path !== '*' && !isExternal(route.path)) {
        const _path = `${baseUrl}/${route.path}`;
        route.path = _path.replace(/\/{2,}/g, () => '/');
      }

      /* 给路由指定布局 */
      if (routeLayoutMap.has(route.name)) {
        route.meta.layout = routeLayoutMap.get(route.name);
      }

      // 设置 不可关闭标签
      if (!hasPermi('page:home-dashboard') && route.name === 'TodoPage') {
        route.meta.noClosable = true;
      } else if (route.name === 'HomePage') {
        route.meta.noClosable = true;
      }

      /* 设置activeMenu */
      const activeMenu = route.meta.activeMenu;
      if (!!activeMenu) {
        route.meta.activeMenu = routeMap.get(activeMenu)?.name || '';
      } else if (!!parentRoute && route.meta.hidden) {
        route.meta.activeMenu = parentRoute.name;
      }

      if (route.children && route.children.length > 0) {
        route.children = configureRoutes(route.children, route.path, route);
        route.childrenPathList = route.children.flatMap((_) => _.childrenPathList);

        if (MENU_TYPE.DIRECTORY.match(route.meta.type)) {
          if (route.name === 'Root') {
            if (hasPermi('page:home-dashboard')) {
              route.redirect = route.children[0].redirect || route.children[0].path;
            } else if (hasPermi('page:todo')) {
              route.redirect = { name: 'TodoPage' };
              route.meta.hidden = true;
            } else if (hasPermi('page:user-notice')) {
              route.redirect = { name: 'SystemNoticeUserNotice' };
              route.meta.hidden = true;
            } else {
              route.redirect = route.children[0].redirect || route.children[0].path;
            }
          } else {
            route.redirect = route.children[0].redirect || route.children[0].path;
          }
        }
      } else {
        route.childrenPathList = [route.path];
      }

      if (dynamicNewTabRouteNameList.includes(route.name)) {
        route.meta.dynamicNewTab = true;
      }

      return route;
    });
}

/**
 * 生成路由名称
 * @description 路由名称由组件路径生成
 * @param route
 * @param topPathList
 * @returns {string}
 */
function createRouteNameBy(route, topPathList) {
  const comPath = !!route.component
    ? route.component
    : route.path === '/'
      ? 'Root'
      : ['not-com', ...topPathList, route.path].join('/').replaceAll(/\/{2,}/g, '/');

  return toCamelCase(comPath, true).replace(/Index$/, 'Page');
}

// 匹配views里面所有的.vue文件
const modules = import.meta.glob(['../views/**/*.vue', '!../views/**/components/**/*.vue']);
const generateViewLoader = (comPath, p) => {
  if (!comPath) return null;
  let viewLoader;
  for (const path in modules) {
    const dir = path.split('views/')[1].split('.vue')[0];
    if (dir === comPath) {
      viewLoader = () => modules[path]();
    }
  }
  return viewLoader;
};

export const getRouterRedirect = (route) => {
  const redirect = route.redirect;
  if (!redirect) return route;
  const _route = {};
  if (typeof redirect === 'string') {
    _route.path = redirect;
  } else if (isObjectBy(redirect)) {
    if (redirect.path) _route.path = redirect.path;
    if (redirect.name) _route.name = redirect.name;
    if (redirect.query) _route.query = redirect.query;
    if (redirect.params) _route.params = redirect.params;
  }

  if (!_route.query && route.query) _route.query = route.query;
  if (!_route.params && route.params) _route.params = route.params;
  return _route;
};

/**
 * 获取开发环境的测试路由
 * @returns {Promise<*>}
 */
const getDevTestRoutes = async () => {
  try {
    const modules = import.meta.glob('../views/TEST/test-routes.js');
    let routes;
    for (const path in modules) {
      const res = await modules[path]();
      routes = res.testRoutes;
    }
    return routes;
  } catch (error) {
    console.error(error);
  }
};
