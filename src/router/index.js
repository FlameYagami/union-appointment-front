import { createRouter, createWebHistory } from 'vue-router';

import { MENU_TYPE } from '@/meta/system.js';
import { setupPermissions } from '@/router/permission.js';

/**
 * 公共路由
 * @type {CustomRouteRecord[]}
 */
export const constantRoutes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/login.vue'),
    meta: { hidden: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/register/register.vue'),
    meta: { hidden: true }
  },
  {
    path: '/redirect',
    name: 'Redirect',
    component: () => import('@/views/redirect/index.vue'),
    meta: { hidden: true }
  },
  {
    path: '/401',
    name: '401',
    component: () => import('@/views/error/401.vue'),
    meta: { hidden: true }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/error/404.vue'),
    meta: { hidden: true, fullScreen: true }
  }
];

/**
 * 动态路由，基于用户权限动态去加载
 * @type {CustomRouteRecord[]}
 */
export const asyncRoutes = [
  /*  {
   path: '/',
   redirect: '/index',
   meta: {},
   component: () => import("@/layouts/index.vue"),
   children: [
   {
   path: 'index',
   name: 'Home',
   component: () => import('@/views/home/index.vue'),
   meta: {
   title: "首页",
   type: MENU_TYPE.MENU.code,
   icon: "dashboard",
   noClosable: true
   }
   },
   ]
   },*/
];

/**
 * 开发环境的路由配置
 * 用法1： {target: 'NotComTool', list: []} -- 插入指定路由
 * 用法2： 正常路由配置 -- 直接插入根路由
 * @type {CustomRouteRecord[]}
 */
export const devRoutes = [
  {
    path: '/tool',
    name: 'NotComTool',
    meta: { title: '开发工具', type: MENU_TYPE.DIRECTORY.code, icon: 'tool', parentId: '1000000000000000000' },
    children: [
      {
        path: import.meta.env['VITE_APP_REQUEST_URL'] + '/doc.html',
        name: 'SwaggerDoc',
        meta: {
          title: '系统接口',
          type: MENU_TYPE.MENU.code,
          linkUrl: import.meta.env['VITE_APP_REQUEST_URL'] + '/doc.html',
          target: '_blank',
          icon: 'swagger'
        }
      },
      {
        path: 'gen',
        meta: { title: '代码生成', type: MENU_TYPE.DIRECTORY.code },
        name: 'NotComGen',
        children: [
          {
            path: 'gen-page',
            name: 'ToolGenPage',
            component: () => import('@/views/tool/gen/index.vue'),
            meta: {
              title: '代码生成',
              type: MENU_TYPE.MENU.code,
              icon: 'line-generate-code',
              hidden: true,
              target: '_blank'
            },
            beforeEnter: (to, from, next) => {
              document.title = to.meta.title;
              next();
            }
          },
          {
            path: 'gen-info',
            name: 'ToolGenInfo',
            component: () => import('@/views/tool/gen/gen-info.vue'),
            meta: { title: '代码生成详情', hidden: true, type: MENU_TYPE.MENU.code, target: '_blank' },
            beforeEnter: (to, from, next) => {
              document.title = to.meta.title;
              next();
            }
          }
        ]
      },
      {
        path: 'select-icon',
        name: 'ToolSelectIconPage',
        component: () => import('@/views/tool/select-icon/index.vue'),
        meta: { title: '选择图标', type: MENU_TYPE.MENU.code, target: '_blank' },
        beforeEnter: (to, from, next) => {
          document.title = to.meta.title;
          next();
        }
      }
    ]
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes: constantRoutes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    } else {
      return { top: 0 };
    }
  }
});

function fatteningRoutes(routes) {
  return routes.flatMap((route) => {
    return route.children ? fatteningRoutes(route.children) : route;
  });
}

function addRouter(routes) {
  routes.forEach((route) => {
    if (route.meta?.linkUrl) return;
    if (!router.hasRoute(route.name)) router.addRoute(route);
    if (route.children) addRouter(route.children);
  });
}

export function resetRouter(routes = constantRoutes) {
  routes.forEach((route) => {
    if (route.children) route.children = fatteningRoutes(route.children);
  });
  router.getRoutes().forEach(({ name }) => {
    if (router.hasRoute(name)) router.removeRoute(name);
  });
  addRouter(routes);
}

/**
 * 清空路由
 * @param retain 需要保留的路由的路由名称数组
 */
export function clearRoutes(retain = []) {
  const retained = constantRoutes.map((item) => item.name).concat(retain);
  router.getRoutes().forEach(({ name }) => {
    if (!retained.includes(name) && router.hasRoute(name)) router.removeRoute(name);
  });
}

export function setupRouter(app) {
  setupPermissions(router);
  app.use(router);
  return router;
}

export const currentRoute = router.currentRoute;

export default router;
