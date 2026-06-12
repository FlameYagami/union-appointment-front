import { LAYOUT } from '@/meta/system.js';

/**
 * 路由布局配置(只能配置路由名称)
 */
const routeLayoutConfiguration = {
  [LAYOUT.FULL_SCREEN.code]: ['ToolGenPage', 'ToolGenInfo', 'ToolSelectIconPage'],
  [LAYOUT.COMMON.code]: [],
  [LAYOUT.FLOAT.code]: [],
  [LAYOUT.COLUMN.code]: [],
  [LAYOUT.COMPREHENSIVE.code]: [],
  [LAYOUT.HORIZONTAL.code]: [],
  [LAYOUT.VERTICAL.code]: []
};

export const routeLayoutMap = Object.keys(routeLayoutConfiguration).reduce((acc, key) => {
  routeLayoutConfiguration[key].forEach((item) => {
    if (acc.has(item)) throw new Error(`${item} 路由有多个布局,请保证路由布局只有一个`);
    acc.set(item, key);
  });
  return acc;
}, new Map());

/**
 * 不需要登录就可以访问的路由
 * @type {string[]}
 */
export const noLoginRequiredRoutePathList = ['/login', '/register'];

/**
 * 不需要布局组件的路由
 * @type {string[]}
 */
export const notLayoutRoutes = ['Login', 'Register', 'NotFound', '401', 'DashboardPage', 'ReportLungDcmPreview'];

/**
 * 需要动态新增页签的路由
 * @type {string[]}
 */
export const dynamicNewTabRouteNameList = [];
