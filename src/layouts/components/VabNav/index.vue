<script setup>
import config from '@/config/index.js';
import { translate } from '@/i18n/index.js';
import VabAvatar from '@/layouts/components/VabAvatar/index.vue';
import VabBreadcrumb from '@/layouts/components/VabBreadcrumb/index.vue';
import VabFold from '@/layouts/components/VabFold/index.vue';
// import VabErrorLog from '@/layouts/components/VabErrorLog/index.vue'
// import VabLock from '@/layouts/components/VabLock/index.vue'
// import VabSearch from '@/layouts/components/VabSearch/index.vue'
// import VabNotice from '@/layouts/components/VabNotice/index.vue'
// import VabLanguage from '@/layouts/components/VabLanguage/index.vue'
// import VabTheme from '@/layouts/components/VabTheme/index.vue'
import VabFullScreen from '@/layouts/components/VabFullScreen/index.vue';
import VabRefresh from '@/layouts/components/VabRefresh/index.vue';
import useRoutesStore from '@/store/modules/routes.js';
import { getRouterRedirect } from '@/utils/routes.js';
import { isExternal } from '@/utils/validate.js';

defineProps({
  layout: {
    type: String,
    default: ''
  }
});

const { openFirstMenu } = config;
const router = useRouter();

const routesStore = useRoutesStore();
const { getTab: tab, getTabMenu: tabMenu, getRoutes: routes } = storeToRefs(routesStore);

const handleTabClick = () => {
  nextTick(() => {
    if (isExternal(tabMenu.value.path)) {
      window.open(tabMenu.value.path);
      setTimeout(() => {
        router.push('/');
      }, 1000);
    } else if (openFirstMenu) {
      const toRoute = getRouterRedirect(tabMenu.value);
      router.push(toRoute);
      // router.push(tabMenu.value.redirect || tabMenu.value);
    }
  });
};
</script>

<template>
  <div class="vab-nav">
    <el-row :gutter="15">
      <el-col :lg="12" :md="12" :sm="12" :xl="12" :xs="4">
        <div class="left-panel">
          <vab-fold v-if="layout !== 'float'" />
          <el-tabs v-if="layout === 'comprehensive'" v-model="tab.data" tab-position="top" @tab-click="handleTabClick">
            <template v-for="(item, index) in routes" :key="index + item.name">
              <el-tab-pane :name="item.name">
                <template #label>
                  <svg-icon v-if="item.meta.icon" :icon="item.meta.icon" style="min-width: 16px" />
                  <span>{{ translate(item.meta.title) }}</span>
                </template>
              </el-tab-pane>
            </template>
          </el-tabs>
          <vab-breadcrumb v-else class="hidden-xs-only" />
        </div>
      </el-col>
      <el-col :lg="12" :md="12" :sm="12" :xl="12" :xs="20">
        <div class="right-panel">
          <!--<vab-error-log />-->
          <!--<vab-lock />-->
          <!--<vab-search />-->
          <!--<vab-notice />-->
          <vab-full-screen />
          <!--<vab-language />-->
          <!--<vab-theme />-->
          <vab-refresh />
          <vab-avatar />
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<style lang="scss" scoped>
.vab-nav {
  position: relative;
  height: $base-nav-height;
  background: var(--el-color-white);
  box-shadow: $base-box-shadow;
  overflow: hidden;
  padding-left: $base-gap-lg;
  padding-right: $base-gap-lg;
  user-select: none;

  .left-panel {
    display: flex;
    height: $base-nav-height;
    place-items: center center;

    :deep() {
      .fold-unfold {
        margin-right: $base-gap-lg;
      }

      .el-tabs {
        width: 100%;
        margin-left: $base-gap-lg;

        .el-tabs__header {
          margin: 0;

          > .el-tabs__nav-wrap {
            display: flex;
            align-items: center;

            .el-icon-arrow-left,
            .el-icon-arrow-right {
              font-weight: 600;
              color: var(--el-color-grey);
            }

            .el-tabs__item {
              i {
                margin-right: 3px;
              }
            }
          }
        }
      }

      .el-tabs__nav-wrap::after {
        display: none;
      }
    }
  }

  .right-panel {
    display: flex;
    align-items: center;
    height: $base-nav-height;
    place-content: center flex-end;

    & > div {
      margin-left: $base-gap-lg;
    }

    :deep() {
      .svg-icon {
        color: var(--el-color-grey);
        //margin-left: $base-gap-lg;
        cursor: pointer;
      }

      button {
        .svg-icon {
          color: var(--el-color-white);
          cursor: pointer;
          margin-left: 0;
        }
      }
    }
  }
}
</style>
