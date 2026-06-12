import useTabsStore from '@/store/modules/tabs.js';
import { getTabKeyByRoute } from '@/utils/routes.js';

const useAppKeepAliveStore = defineStore('app-keep-alive', () => {
  const keepAliveIncludeList = ref([]);
  const keepAliveExcludeList = ref([]);
  const tabsStore = useTabsStore();

  /**
   * 更新缓存列表
   * @param {object?} refreshRoute - 要刷新缓存的路由
   */
  function updateKeepAliveIncludeList(refreshRoute) {
    keepAliveIncludeList.value = tabsStore.visitedRoutes
      .filter((item) => item.meta.noKeepAlive !== true && item.tabKey !== getTabKeyByRoute(refreshRoute))
      .map((item) => getTabKeyByRoute(item));
  }

  /**
   * 移除指定的缓存
   * @param {object | object[]} route
   */
  function removeKeepAliveInclude(route) {
    const removeList = (Array.isArray(route) ? route : [route]).map((item) => {
      return typeof item === 'string' ? item : getTabKeyByRoute(item);
    });

    if (removeList?.length > 0) {
      keepAliveIncludeList.value = keepAliveIncludeList.value.filter((item) => !removeList.includes(item));
    }
  }

  /**
   * 清空缓存列表
   */
  function clearIncludeList() {
    keepAliveIncludeList.value = [];
  }

  /**
   * 更新缓存排除列表
   * @param {function} callback - 回调函数
   */
  function updateKeepAliveExcludeList(callback) {
    if (callback instanceof Function) {
      keepAliveExcludeList.value = callback([...keepAliveExcludeList.value]) || [];
    } else {
      throw new Error('callback is not a function');
    }
  }

  /**
   * 用来存已经创建的组件
   * @type {Map<any, any>}
   */
  const wrapperMap = new Map();

  /**
   * 将router传传递的组件重新换一个新的组件，原组件包里面
   * @param component
   * @param route
   * @returns {VNode}
   */
  function formatComponentInstance(component, route) {
    let wrapper;
    if (component) {
      const wrapperName = getTabKeyByRoute(route);
      if (wrapperMap.has(wrapperName)) {
        wrapper = wrapperMap.get(wrapperName);
      } else {
        wrapper = createKeepAliveWrapper(wrapperName, component);
        wrapperMap.set(wrapperName, wrapper);
      }
      return h(wrapper);
    }
  }

  /**
   * 判断是否有keepAlive缓存
   * @param key
   * @returns {boolean}
   */
  function hasKeepAliveCache(key) {
    return wrapperMap.has(key);
  }

  /**
   * 移除指定的keepAlive wrapper
   * @param key
   */
  function removeKeepAliveWrapper(key) {
    if (wrapperMap.has(key)) {
      wrapperMap.delete(key);
    }
  }

  return {
    keepAliveIncludeList,
    keepAliveExcludeList,
    updateKeepAliveIncludeList,
    removeKeepAliveInclude,
    clearIncludeList,
    updateKeepAliveExcludeList,
    formatComponentInstance,
    removeKeepAliveWrapper,
    hasKeepAliveCache
  };
});

export default useAppKeepAliveStore;

function createKeepAliveWrapper(wrapperName, component) {
  return {
    name: wrapperName,
    setup() {
      /*
                   // 需要在路由组件中 使用defineExpose 暴露  _handleActivated 和_handleDeactivated 两个方法
                   // 让 keepAlive组件 特有的生命周期(onActivated,onDeactivated)的可以传递到路由组件中
                   const comRef = ref();
                   onActivated(() => {
                   if (comRef.value?._handleActivated instanceof Function) comRef.value._handleActivated();
                   });

                   onDeactivated(() => {
                   if (comRef.value?._handleDeactivated instanceof Function) comRef.value._handleDeactivated();
                   });

                   return () => {
                   return h(component, { ref: comRef });
                   };
                   */

      return () => {
        return h(component);
      };
    }
  };
}
