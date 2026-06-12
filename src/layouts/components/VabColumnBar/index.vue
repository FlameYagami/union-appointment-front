<script setup>
import variables from '@/assets/styles/variables/variables.module.scss';
import config from '@/config/index.js';
import { translate } from '@/i18n/index.js';
import VabLogo from '@/layouts/components/VabLogo/index.vue';
import VabMenu from '@/layouts/components/VabMenu/index.vue';
import useRoutesStore from '@/store/modules/routes.js';
import useSettingsStore from '@/store/modules/settings.js';
import { getRouterRedirect } from '@/utils/routes.js';
import { isExternal } from '@/utils/validate.js';

const { defaultOpeneds, openFirstMenu, uniqueOpened } = config;
const route = useRoute();
const router = useRouter();

const settingsStore = useSettingsStore();
const { theme, collapse } = storeToRefs(settingsStore);
const { foldSideBar, openSideBar } = settingsStore;
const routesStore = useRoutesStore();
const {
  getTab: tab,
  getTabMenu: tabMenu,
  getActiveMenu: activeMenu,
  getRoutes: routes,
  getPartialRoutes: partialRoutes
} = storeToRefs(routesStore);

const handleTabClick = () => {
  nextTick(() => {
    if (isExternal(tabMenu.value.path)) {
      window.open(tabMenu.value.path);
      setTimeout(() => {
        router.push('/');
      }, 1000);
    } else if (openFirstMenu) {
      // router.push(tabMenu.value.redirect || tabMenu.value);
      const toRoute = getRouterRedirect(tabMenu.value);
      router.push(toRoute);
    }
  });
};

watchEffect(() => {
  const foldUnfold = document.querySelector('.fold-unfold');
  if (theme.value.layout === 'column' && route.meta.noColumn) {
    foldSideBar();
    if (foldUnfold) foldUnfold.style = 'display:none';
  } else {
    openSideBar();
    if (foldUnfold) foldUnfold.style = '';
  }
});
</script>

<template>
  <el-scrollbar
    :class="{
      'is-collapse': collapse,
      ['vab-column-bar-container-' + theme.columnStyle]: true
    }"
    class="vab-column-bar-container"
  >
    <vab-logo />
    <el-tabs v-model="tab.data" tab-position="left" @tab-click="handleTabClick">
      <template v-for="(item, index) in routes" :key="index + item.name">
        <el-tab-pane :name="item.name">
          <template #label>
            <div
              :class="{
                ['vab-column-grid-' + theme.columnStyle]: true
              }"
              :title="translate(item.meta.title)"
              class="vab-column-grid"
            >
              <div>
                <svg-icon v-if="item.meta.icon" :icon="item.meta.icon" />
                <span>
                  {{ translate(item.meta.title) }}
                </span>
              </div>
            </div>
          </template>
        </el-tab-pane>
      </template>
    </el-tabs>

    <el-menu
      :background-color="variables['column-second-menu-background']"
      :default-active="activeMenu.data"
      :default-openeds="defaultOpeneds"
      :unique-opened="uniqueOpened"
      mode="vertical"
    >
      <el-divider>
        {{ translate(tabMenu ? tabMenu.meta.title : tabMenu) }}
      </el-divider>
      <template v-for="item in partialRoutes" :key="`${item.path}_${item.meta.id}`">
        <vab-menu v-if="!item.meta.hidden" :item="item" />
      </template>
    </el-menu>
  </el-scrollbar>
</template>

<style lang="scss" scoped>
@use 'sass:math';

@mixin active {
  &:hover {
    color: var(--el-color-primary);
    background-color: $base-column-second-menu-active !important;

    i,
    svg {
      color: var(--el-color-primary);
    }
  }

  &.is-active {
    color: var(--el-color-primary);
    background-color: $base-column-second-menu-active !important;
  }
}

.vab-column-bar-container {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  width: var(--el-left-menu-width);
  height: 100vh;
  background: $base-column-second-menu-background;
  box-shadow: $base-box-shadow;
  overflow: hidden;

  &-vertical,
  &-card,
  &-arrow {
    :deep() {
      .el-tabs + .el-menu {
        left: $base-left-menu-width-min;
        width: calc(var(--el-left-menu-width) - #{$base-left-menu-width-min});
        border: 0;
      }
    }
  }

  &-horizontal {
    :deep() {
      .logo-container-column {
        .logo {
          width: $base-left-menu-width-min * 1.3 !important;
        }

        .title {
          margin-left: $base-left-menu-width-min * 1.3 !important;
        }
      }

      .el-tabs + .el-menu {
        left: $base-left-menu-width-min * 1.3;
        width: calc(var(--el-left-menu-width) - #{$base-left-menu-width-min} * 1.3);
        border: 0;
      }
    }
  }

  &-card {
    :deep() {
      .el-tabs {
        .el-tabs__item {
          padding: 5px !important;

          .vab-column-grid {
            width: $base-left-menu-width-min - 10 !important;
            height: $base-left-menu-width-min - 10 !important;
            border-radius: 5px;
          }

          &.is-active {
            background: transparent !important;

            .vab-column-grid {
              background: var(--el-color-primary);
            }
          }
        }
      }

      .el-tabs + .el-menu {
        left: $base-left-menu-width-min + 10;
        width: calc(var(--el-left-menu-width) - #{$base-left-menu-width-min} - 20px);
      }

      .el-sub-menu .el-sub-menu__title,
      .el-menu-item {
        min-width: 180px;
        border-radius: 5px;
        margin-bottom: 5px;
      }
    }
  }

  &-arrow {
    :deep() {
      .el-tabs {
        .el-tabs__item {
          &.is-active {
            background: transparent !important;

            .vab-column-grid {
              background: transparent !important;

              &::after {
                position: absolute;
                right: 0;
                width: 0;
                height: 0;
                border-color: transparent #{var(--el-color-white)} transparent transparent;
                border-style: solid dashed dashed;
                border-width: 8px;
                content: '';
                overflow: hidden;
              }
            }
          }
        }
      }

      .el-tabs + .el-menu {
        left: $base-left-menu-width-min + 10;
        width: calc(var(--el-left-menu-width) - #{$base-left-menu-width-min} - 20px);
      }

      .el-sub-menu .el-sub-menu__title,
      .el-menu-item {
        min-width: 180px;
        border-radius: 5px;
        margin-bottom: 5px;
      }
    }
  }

  .vab-column-grid {
    display: flex;
    align-items: center;
    width: $base-left-menu-width-min;
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    word-break: break-all;

    &-vertical,
    &-card,
    &-arrow {
      justify-content: center;
      height: $base-left-menu-width-min;

      > div {
        display: flex;
        flex-direction: column;
        align-items: center;

        svg {
          //position: relative;
          //top: 8px;
          //display: block;
          width: $base-font-size-md + 4;
          height: $base-font-size-md + 4;
        }

        .svg-icon {
          display: block;
          height: 20px;
        }
      }
    }

    &-horizontal {
      justify-content: left;
      width: $base-left-menu-width-min * 1.3;
      height: #{math.div($base-left-menu-width-min, 1.3)};
      padding-left: #{math.div($base-gap-lg, 2)};
    }
  }

  :deep() {
    * {
      transition: $base-transition;
    }

    .el-scrollbar__wrap {
      overflow-x: hidden;
    }

    .el-tabs {
      position: fixed;
      box-shadow: $base-box-shadow;

      .el-tabs__header.is-left {
        margin-right: 0 !important;

        .el-tabs__nav-wrap.is-left {
          background: $base-column-first-menu-background;
          margin-right: 0 !important;

          .el-tabs__nav-scroll {
            height: 100%;
            overflow-y: auto;

            &::-webkit-scrollbar {
              width: 0;
              height: 0;
            }
          }
        }
      }

      .el-tabs__nav {
        height: calc(100vh - #{$base-logo-height});
        background: $base-column-first-menu-background;
      }

      .el-tabs__item {
        height: auto;
        padding: 0;
        color: var(--el-color-white);

        &.is-active {
          background: var(--el-color-primary);
        }
      }
    }

    .el-tabs__active-bar.is-left,
    .el-tabs--left .el-tabs__nav-wrap.is-left::after {
      display: none;
    }

    .el-menu {
      border: 0;

      .el-divider {
        margin: 0 0 $base-gap-lg;
        background-color: #f6f6f6;

        &__text {
          color: var(--el-color-black);
        }
      }

      .el-menu-item,
      .el-sub-menu__title {
        height: $base-menu-item-height;
        line-height: $base-menu-item-height;
        overflow: hidden;
        text-overflow: ellipsis;
        vertical-align: middle;
        white-space: nowrap;

        @include active;
      }
    }
  }

  &.is-collapse {
    :deep() {
      width: 0;
    }
  }
}
</style>
