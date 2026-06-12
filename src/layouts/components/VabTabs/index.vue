<script setup>
import { translate } from '@/i18n/index.js';
import VabFold from '@/layouts/components/VabFold/index.vue';
import DropdownToolbar from '@/layouts/components/VabTabs/component/DropdownToolbar.vue';
import useDropdownToolbar from '@/layouts/components/VabTabs/component/useDropdownToolbar.js';
import { $pub } from '@/plugin/mitter.js';
import useRoutesStore from '@/store/modules/routes.js';
import useSettingsStore from '@/store/modules/settings.js';
import useTabsStore from '@/store/modules/tabs.js';
import { getTabKeyByRoute } from '@/utils/routes.js';

defineProps({
  layout: {
    type: String,
    default: ''
  }
});

const route = useRoute();
const router = useRouter();

const settingsStore = useSettingsStore();
const { theme } = storeToRefs(settingsStore);
const routesStore = useRoutesStore();
const { getRoutes: routes } = storeToRefs(routesStore);
const tabsStore = useTabsStore();
const { getVisitedRoutes: visitedRoutes, activeTabKey } = storeToRefs(tabsStore);
const {
  addVisitedRoute,
  delVisitedRoute,
  delOthersVisitedRoutes,
  delLeftVisitedRoutes,
  delRightVisitedRoutes,
  delAllVisitedRoutes,
  setTabActive
} = tabsStore;

const active = ref(false);

/** 打开下拉菜单的tab路由 */
const hoverRoute = ref();

const isNoCLosable = (tag) => tag.meta.noClosable;
const handleTabClick = (tab) => {
  if (activeTabKey.value !== getTabKeyByRoute(tab)) router.push(visitedRoutes.value[tab.index]);
};
const handleVisibleChange = (val) => {
  active.value = val;
};
const initNoCLosableTabs = () => {
  router.getRoutes().forEach((_route) => {
    if (_route.meta.noClosable) addTabs(_route, true, false);
  });
};
/**
 * 添加标签页
 * @param tag route
 * @param insertFirst - 往首位插入
 * @param needActive - 是否需要激活当前新增的页签（默认为true-激活）
 * @returns {Promise<void>}
 */
const addTabs = async (tag, insertFirst, needActive = true) => {
  const tab = await addVisitedRoute(tag, insertFirst);
  if (needActive) setTabActive(tab);
};

/**
 * 根据原生路径删除标签中的标签
 * @param tabKey 原生路径
 * @returns {Promise<void>}
 */
const handleTabRemove = async (tabKey) => {
  await delVisitedRoute({ tabKey });
};
const handleCommand = (command) => {
  switch (command) {
    case 'refreshThisTab':
      refreshThisTab();
      break;
    case 'closeOthersTabs':
      closeOthersTabs();
      break;
    case 'closeLeftTabs':
      closeLeftTabs();
      break;
    case 'closeRightTabs':
      closeRightTabs();
      break;
    case 'closeAllTabs':
      closeAllTabs();
      break;
  }
};
/**
 * 刷新当前标签页
 * @returns {Promise<void>}
 */
const refreshThisTab = () => {
  $pub('reload-router-view');
};

/**
 * 删除其他标签页
 * @returns {Promise<void>}
 */
const closeOthersTabs = async () => {
  if (hoverRoute.value) {
    await delOthersVisitedRoutes(hoverRoute.value);
  } else {
    await delOthersVisitedRoutes(route);
  }
  await closeMenu();
};

/**
 * 删除左侧标签页
 * @returns {Promise<void>}
 */
const closeLeftTabs = async () => {
  if (hoverRoute.value) {
    await delLeftVisitedRoutes(hoverRoute.value);
  } else {
    await delLeftVisitedRoutes(route);
  }
  await closeMenu();
};

/**
 * 删除右侧标签页
 * @returns {Promise<void>}
 */
const closeRightTabs = async () => {
  if (hoverRoute.value) {
    await delRightVisitedRoutes(hoverRoute.value);
  } else {
    await delRightVisitedRoutes(route);
  }
  await closeMenu();
};

/**
 * 删除所有标签页
 * @returns {Promise<void>}
 */
const closeAllTabs = async () => {
  await delAllVisitedRoutes();
  await toLastTab();
  await closeMenu();
};

/**
 * 跳转最后一个标签页
 */
const toLastTab = async () => {
  const latestView = visitedRoutes.value.filter((_) => _.path !== getTabKeyByRoute(route)).slice(-1)[0];
  latestView ? await router.push(latestView) : await router.push('/');
};

const visible = ref(false);

const toolbarTriggerRef = ref(null);
const openMenu = (event, targetTab) => {
  const targetTabKey = targetTab.tabKey;
  toolbarTriggerRef.value = event.target.closest('.el-tabs__item');
  if (!toolbarTriggerRef.value || !targetTabKey) return;
  const visibleRouteCount = visitedRoutes.value.length;
  const config = {
    hideRefresh: targetTabKey !== activeTabKey.value,
    hideLeft: targetTabKey === getTabKeyByRoute(visitedRoutes.value[0]),
    hideRight: targetTabKey === getTabKeyByRoute(visitedRoutes.value[visitedRoutes.value.length - 1]),
    hideOther: visibleRouteCount <= 1,
    hideAll: visibleRouteCount <= 1
  };
  popoverDropdownMenuList.value = getDropdownMenuList(config);
  if (popoverDropdownMenuList.value.length < 1) return;
  hoverRoute.value = targetTab;
  visible.value = true;
};

const closeMenu = () => {
  visible.value = false;
  hoverRoute.value = null;
  popoverDropdownMenuList.value = [];
  toolbarTriggerRef.value = null;
};

const { dropdownMenuList, popoverDropdownMenuList, getDropdownMenuList } = useDropdownToolbar();

onMounted(() => {
  initNoCLosableTabs(routes.value);
});

watchEffect(() => {
  if (visible.value) {
    document.body.addEventListener('click', closeMenu);
  } else {
    document.body.removeEventListener('click', closeMenu);
  }
});
</script>

<template>
  <div class="vab-tabs">
    <vab-fold v-if="layout === 'common'" />
    <el-tabs
      v-model="activeTabKey"
      :class="{
        ['vab-tabs-content-' + theme.tabsBarStyle]: true
      }"
      class="vab-tabs-content"
      type="card"
      @tab-click="handleTabClick"
      @tab-remove="handleTabRemove"
      @contextmenu.prevent
    >
      <el-tab-pane v-for="item in visitedRoutes" :key="item.tabKey" :closable="!isNoCLosable(item)" :name="item.tabKey">
        <template #label>
          <span class="tabs-item__content" @contextmenu.prevent="openMenu($event, item)">
            <template v-if="theme.showTabsIcon">
              <svg-icon v-if="item.meta && item.meta.icon" :icon="item.meta.icon" />
              <!--  如果没有图标那么取第二级的图标 -->
              <svg-icon v-else :icon="item.parentIcon" />
            </template>
            <span v-if="item.meta && item.meta.title">
              {{ translate(item.meta.title) }}
            </span>
          </span>
        </template>
      </el-tab-pane>
    </el-tabs>

    <el-dropdown
      placement="bottom-end"
      popper-class="vab-tabs-more-dropdown"
      @command="handleCommand"
      @visible-change="handleVisibleChange"
    >
      <span :class="{ 'vab-tabs-more-active': active }" class="vab-tabs-more">
        <span class="vab-tabs-more-icon">
          <i class="box box-t"></i>
          <i class="box box-b"></i>
        </span>
      </span>
      <template #dropdown>
        <el-dropdown-menu class="tabs-more">
          <template v-for="item in dropdownMenuList">
            <el-dropdown-item :command="item.key">
              <svg-icon :icon="item.icon" />
              <span>
                {{ translate(item.label) }}
              </span>
            </el-dropdown-item>
          </template>
        </el-dropdown-menu>
      </template>
    </el-dropdown>

    <el-popover v-model:visible="visible" :virtual-ref="toolbarTriggerRef" placement="bottom" virtual-triggering>
      <template #default>
        <dropdown-toolbar :button-list="popoverDropdownMenuList" class="contextmenu" @command="handleCommand">
          <template #dropdown-menu-item="{ data, menuItemClassName }">
            <li :class="menuItemClassName" :data-key="data.key" aria-hidden="false">
              <svg-icon :icon="data.icon" />
              <span>{{ translate(data.label) }}</span>
            </li>
          </template>
        </dropdown-toolbar>
      </template>
    </el-popover>
  </div>
</template>

<style lang="scss" scoped>
@use 'sass:math';

:deep(.el-dropdown-menu__item) {
  svg {
    margin-right: $base-icon-spec;
  }
}

.vab-tabs {
  position: relative;
  display: flex;
  align-items: flex-end;
  min-height: $base-tabs-height;
  background: var(--el-color-white);
  border-top: 1px solid #f6f6f6;
  //gap: 10px;
  box-sizing: border-box;
  padding-left: $base-gap-lg;
  padding-right: $base-gap-lg;
  place-content: center space-between;
  user-select: none;

  $smooth-tag-item-height: $base-tag-item-height + 4;

  :deep(.fold-unfold) {
    height: $smooth-tag-item-height;
    margin-right: 0;
  }

  :deep(.el-tabs__item) {
    & > .tabs-item__content {
      display: flex !important;
      align-items: center !important;

      & > .svg-icon {
        margin-right: $base-icon-spec;
      }
    }
  }

  &-content {
    flex: 1 !important;
    width: calc(100% - 40px);
    height: min-content;
    padding: 0 10px;

    :deep(.el-tabs__header) {
      margin-bottom: 0;

      .el-tabs__nav-wrap {
        .el-tabs__nav-next,
        .el-tabs__nav-prev {
          display: flex;
          justify-content: center;
          align-items: center;
        }
      }
    }

    &-card {
      height: $base-tag-item-height;

      :deep() {
        .el-tabs__nav-next,
        .el-tabs__nav-prev {
          height: $base-tag-item-height;
          line-height: $base-tag-item-height;
        }

        .el-tabs__header {
          border-bottom: 0;

          .el-tabs__nav {
            border: 0;
          }

          .el-tabs__item {
            height: $base-tag-item-height;
            line-height: $base-tag-item-height;
            border: 1px solid $base-border-color !important;
            border-radius: $base-border-radius-sm;
            transition: padding 0.3s cubic-bezier(0.645, 0.045, 0.355, 1) !important;
            box-sizing: border-box;
            margin-right: 5px;

            &.is-active {
              color: var(--el-color-primary);
              background: var(--el-color-primary-light-9);
              border: 1px solid var(--el-color-primary);
              outline: none;
            }

            &:hover {
              border: 1px solid var(--el-color-primary);
            }
          }
        }
      }
    }

    &-smart {
      height: $base-tag-item-height;

      :deep() {
        .el-tabs__nav-next,
        .el-tabs__nav-prev {
          height: $base-tag-item-height;
          line-height: $base-tag-item-height;
        }

        .el-tabs__header {
          border-bottom: 0;

          .el-tabs__nav {
            border: 0;
          }

          .el-tabs__item {
            height: $base-tag-item-height;
            line-height: $base-tag-item-height;
            border: 0;
            transition: padding 0.3s cubic-bezier(0.645, 0.045, 0.355, 1) !important;
            margin-right: 5px;
            outline: none;

            &.is-active {
              background: var(--el-color-primary-light-9);
              outline: none;

              &::after {
                width: 100%;
                transition: $base-transition;
              }
            }

            &::after {
              position: absolute;
              bottom: 0;
              left: 0;
              width: 0;
              height: 2px;
              background-color: var(--el-color-primary);
              transition: $base-transition;
              content: '';
            }

            &:hover {
              background: var(--el-color-primary-light-9);

              &::after {
                width: 100%;
                transition: $base-transition;
              }
            }
          }
        }
      }
    }

    &-smooth {
      height: $smooth-tag-item-height;
      $tabs-item-gap-x: 30px;

      :deep() {
        .el-tabs__nav-next,
        .el-tabs__nav-prev {
          height: $smooth-tag-item-height;
          line-height: $smooth-tag-item-height;
        }

        .el-tabs__header {
          border-bottom: 0;

          .el-tabs__nav {
            align-items: flex-end;
            border: 0;
          }

          .el-tabs__item {
            height: $smooth-tag-item-height;
            padding: 0 $tabs-item-gap-x;
            line-height: $smooth-tag-item-height;
            text-align: center;
            border: 0;
            transition: padding 0.3s cubic-bezier(0.645, 0.045, 0.355, 1) !important;
            margin-right: -18px;
            outline: none;

            &:nth-child(2) {
              padding-left: $tabs-item-gap-x;
            }

            &.is-closable:hover {
              padding: 0 30px;
            }

            &.is-active {
              padding: 0 $tabs-item-gap-x;
              color: var(--el-color-primary);
              background: var(--el-color-primary-light-9);
              mask: url('@/assets/images/tabs_images/vab-tab.png');
              mask-size: 100% 100%;
              outline: none;

              &:hover {
                padding: 0 $tabs-item-gap-x !important;
                color: var(--el-color-primary);
                background: var(--el-color-primary-light-9);
                mask: url('@/assets/images/tabs_images/vab-tab.png');
                mask-size: 100% 100%;
              }

              &.is-closable {
                padding: 0 $tabs-item-gap-x;
              }
            }

            &:hover {
              padding: 0 $tabs-item-gap-x !important;
              color: var(--el-color-black);
              background: #dee1e6;
              mask: url('@/assets/images/tabs_images/vab-tab.png');
              mask-size: 100% 100%;
            }
          }
        }
      }
    }
  }

  &-more {
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
    height: $smooth-tag-item-height;
    box-sizing: border-box;

    &-active,
    &:hover {
      &::after {
        position: absolute;
        bottom: 0;
        left: 0;
        height: 0;
        content: '';
      }

      .vab-tabs-more-icon {
        transform: rotate(90deg);

        .box-t {
          &::before {
            transform: rotate(45deg);
          }
        }

        .box::before,
        .box::after {
          background: var(--el-color-primary);
        }
      }
    }

    &-icon {
      display: inline-block;
      color: #9a9a9a;
      transition: transform 0.3s ease-out;
      cursor: pointer;

      .box {
        position: relative;
        display: block;
        width: 14px;
        height: 8px;

        &::before {
          position: absolute;
          top: 2px;
          left: 0;
          width: 6px;
          height: 6px;
          background: #9a9a9a;
          content: '';
        }

        &::after {
          position: absolute;
          top: 2px;
          left: 8px;
          width: 6px;
          height: 6px;
          background: #9a9a9a;
          content: '';
        }
      }

      .box-t {
        &::before {
          transition: transform 0.3s ease-out 0.3s;
        }
      }
    }
  }
}
</style>

<style lang="scss">
.el-popper:has(.contextmenu) {
  width: auto !important;
  min-width: unset !important;
  padding: 0;
}
</style>
