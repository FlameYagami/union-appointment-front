<script setup>
import variables from '@/assets/styles/variables/variables.module.scss';
import SwitchRole from '@/layouts/components/SwitchRole/index.vue';
import VabAvatar from '@/layouts/components/VabAvatar/index.vue';
import VabBreadcrumb from '@/layouts/components/VabBreadcrumb/index.vue';
import VabLogo from '@/layouts/components/VabLogo/index.vue';
import VabMenu from '@/layouts/components/VabMenu/index.vue';
import useRoutesStore from '@/store/modules/routes.js';
import useUserStore from '@/store/modules/user.js';

defineOptions({ name: 'VabHeader' });
defineProps({
  layout: {
    type: String,
    default: 'horizontal'
  }
});
const router = useRouter();
const routesStore = useRoutesStore();
const userStore = useUserStore();
const { getActiveMenu: activeMenu, getRoutes: routes } = storeToRefs(routesStore);

const { getNumberOfPeopleOnline: numberOfPeopleOnline } = storeToRefs(userStore);

const menuData = computed(() => {
  return routes.value.flatMap((route) => {
    return route['meta'] && route['meta']['levelHidden'] && route['children'] ? [...route['children']] : route;
  });
});
</script>

<template>
  <div class="vab-header">
    <vab-logo />
    <div class="right-panel">
      <div class="right-panel__start">
        <vab-breadcrumb v-if="layout !== 'horizontal'" />

        <el-menu
          v-if="layout === 'horizontal'"
          :active-text-color="variables['menu-color-active']"
          :background-color="variables['menu-background']"
          :default-active="activeMenu.data"
          :text-color="variables['menu-color']"
          menu-trigger="hover"
          mode="horizontal"
        >
          <template v-for="(item, index) in menuData">
            <vab-menu
              v-if="item['meta'] && !item['meta']['hidden']"
              :key="`${item.path}_${item.meta.id}`"
              :item="item"
              :layout="layout"
            />
          </template>
        </el-menu>
      </div>
      <div class="right-panel__end">
        <div
          v-if="numberOfPeopleOnline > 0"
          v-hasPermi="['server:home:online-user']"
          class="number-of-people-online-text"
        >
          <span class="number-of-people-online-label">在线人数</span>
          <span class="number-of-people-online-count">{{ numberOfPeopleOnline }}</span>
        </div>
        <!--<VabNotice />-->

        <!--角色切换-->
        <switch-role />

        <!--头像-->
        <vab-avatar />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use 'sass:math';

.vab-header {
  display: flex;
  align-items: center;
  height: $base-header-height;
  padding: 0 $base-gap-lg;
  background: $base-menu-background;

  .right-panel {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex: 1;
    height: $base-header-height;

    .right-panel__start {
      display: flex;
      justify-content: center;
      flex: 1;

      :deep(.el-menu) {
        &.el-menu--horizontal {
          display: flex;
          justify-content: center;
          align-items: center;
          min-width: 450px;
          border: 0 !important;
          gap: 3px;

          --el-menu-horizontal-height: 40px;
          --el-menu-item-height: 40px;
          --el-menu-sub-item-height: 40px;

          .el-sub-menu {
            border-radius: 3px;
            overflow: hidden;

            .el-sub-menu__title {
              border: 0;
            }

            &.el-sub-menu__hide-arrow {
              .el-sub-menu__title {
                padding-right: var(--el-menu-base-level-padding);
              }
            }
          }

          > .el-menu-item {
            border: 0;
            border-radius: 3px;

            .el-tag {
              position: relative !important;
              margin-left: 25px;
              margin-right: -20px;
              margin-top: 0 !important;
            }

            .vab-dot {
              float: right;
              margin-top: #{math.div($base-header-height - 6, 2)} + 1;
            }

            @media only screen and (width <= 1199px) {
              .el-tag {
                display: none;
              }
            }
          }
        }
      }
    }

    .right-panel__end {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: $base-gap-lg;
      padding-left: $base-gap-lg;

      .number-of-people-online-text {
        display: flex;
        flex-direction: column;
        align-items: center;
        height: 32px;
        font-weight: 600;
        line-height: 20px;
        padding-bottom: $base-gap-sm;
        white-space: nowrap;

        .number-of-people-online-count {
          width: 100%;
          font-size: calc(#{$base-font-size-sm} + 1px);
          font-weight: 900;
          color: $base-color-primary;
          text-align: center;
          margin-top: 4px;
          white-space: nowrap;
        }
      }

      :deep(.svg-icon) {
        font-size: 18px;
        cursor: pointer;
      }
    }
  }
}
</style>
