<script setup>
import VabProgress from 'nprogress';

import config from '@/config/index.js';
import { $sub, $unsub } from '@/plugin/mitter.js';
import useAppKeepAliveStore from '@/store/modules/keep-alive.js';
import useRoutesStore from '@/store/modules/routes.js';
import useSettingsStore from '@/store/modules/settings.js';
import { getRouteActiveName, getTabKeyByRoute } from '@/utils/routes.js';

defineOptions({ name: 'VabRouterView' });
const { keepAliveMaxNum } = config;
const route = useRoute();

const settingsStore = useSettingsStore();
const { theme } = storeToRefs(settingsStore);
const routerStore = useRoutesStore();
const { tab } = storeToRefs(routerStore);
const { changeActiveMenu } = routerStore;
const appKeepAliveStore = useAppKeepAliveStore();
const { formatComponentInstance, updateKeepAliveIncludeList, updateKeepAliveExcludeList, hasKeepAliveCache } =
  appKeepAliveStore;
const { keepAliveIncludeList, keepAliveExcludeList } = storeToRefs(appKeepAliveStore);

const componentRef = ref();
const showComponent = ref(true);

watch(
  () => route.fullPath,
  () => {
    if (tab.value.data !== route.matched[0].name) tab.value.data = route.matched[0].name;
    changeActiveMenu(getRouteActiveName(route));
    updateKeepAliveIncludeList();
  }
);

$sub('reload-router-view', (_route = route) => {
  if (theme.value.showProgressBar) VabProgress.start();
  handleReloadCurrentRouterView(_route);
  setTimeout(() => {
    if (theme.value.showProgressBar) VabProgress.done();
  }, 200);
});

/**
 * 刷新当前RouterView
 */
const handleReloadCurrentRouterView = async (_route = route) => {
  const curTabKey = getTabKeyByRoute(_route);
  if (hasKeepAliveCache(_route) && keepAliveIncludeList.value.includes(curTabKey)) {
    /* 有缓存旧前将缓存移除 */
    updateKeepAliveExcludeList((excludeList) => {
      excludeList.push(curTabKey);
      return excludeList;
    });
  }
  showComponent.value = false;

  await nextTick();

  if (hasKeepAliveCache(_route)) {
    updateKeepAliveExcludeList((excludeList) => {
      const delIndex = excludeList.indexOf(curTabKey);
      if (delIndex > -1) {
        excludeList.splice(delIndex, 1);
      }
      return excludeList;
    });
  }

  showComponent.value = true;
};

onBeforeMount(() => {
  /* 在keepAlive 组件加载前获取到需要缓存的组件名称 */
  useAppKeepAliveStore().updateKeepAliveIncludeList();
});

onMounted(() => {
  changeActiveMenu(getRouteActiveName(route));
});

onBeforeUnmount(() => {
  $unsub('reload-router-view');
});
</script>

<template>
  <!--
  keepAlive 组件内部不可有注释 keepAlive
  匹配的名称必须与路由名称一致
  -->
  <router-view v-slot="{ Component }" v-if="showComponent">
    <!--<transition name="fade-transform" mode="out-in">-->
    <keep-alive :exclude="keepAliveExcludeList" :include="keepAliveIncludeList" :max="keepAliveMaxNum">
      <component :is="formatComponentInstance(Component, route)" :key="getTabKeyByRoute(route)" ref="componentRef" />
    </keep-alive>
    <!--</transition>-->
  </router-view>
</template>
