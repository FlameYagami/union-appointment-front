<template>
  <CustomWatermark>
    <div :class="{ mobile }" class="vue-admin-better-wrapper">
      <component
        :is="themeLayout"
        :collapse="collapse"
        :device="device"
        :fixed-header="theme.fixedHeader"
        :show-tabs="theme.showTabs"
      />
      <!--  主题组件放到layouts下防止主题切换，导致主题组件重新加载 -->
      <VabThemeSetting />
    </div>
  </CustomWatermark>
</template>

<script>
import VabAppMain from '@/layouts/components/VabAppMain/index.vue';
import VabThemeSetting from '@/layouts/components/VabTheme/components/VabThemeSetting.vue';
import VabLayoutFullScreen from '@/layouts/LayoutFullScreen/index.vue';
import VabLayoutColumn from '@/layouts/VabLayoutColumn/index.vue';
import VabLayoutCommon from '@/layouts/VabLayoutCommon/index.vue';
import VabLayoutComprehensive from '@/layouts/VabLayoutComprehensive/index.vue';
import VabLayoutFloat from '@/layouts/VabLayoutFloat/index.vue';
import VabLayoutHorizontal from '@/layouts/VabLayoutHorizontal/index.vue';
import VabLayoutVertical from '@/layouts/VabLayoutVertical/index.vue';
import { LAYOUT } from '@/meta/system.js';
import useSettingsStore from '@/store/modules/settings.js';

export default defineComponent({
  name: 'Layout',
  components: {
    VabAppMain,
    VabLayoutVertical,
    VabLayoutColumn,
    VabLayoutCommon,
    VabLayoutFloat,
    VabLayoutComprehensive,
    VabLayoutHorizontal,
    VabLayoutFullScreen,
    VabThemeSetting
  },
  setup() {
    const route = useRoute();
    const settingsStore = useSettingsStore();
    const { device, collapse, theme } = storeToRefs(settingsStore);
    const { toggleDevice, foldSideBar, openSideBar, updateTheme } = settingsStore;

    const mobile = ref(false);

    const themeLayout = computed(() => 'vab-layout-' + theme.value.layout);

    const resizeBody = () => {
      mobile.value = document.body.getBoundingClientRect().width - 1 < 992;
    };

    watch(mobile, (val) => {
      if (route?.meta.layout === LAYOUT.FULL_SCREEN.code) return;
      if (val) {
        foldSideBar();
      } else {
        openSideBar();
      }

      toggleDevice(val ? 'mobile' : 'desktop');
    });

    resizeBody();
    updateTheme();

    const cleanup = useEventListener('resize', () => {
      resizeBody();
    });

    onUnmounted(() => {
      cleanup();
    });

    return {
      theme,
      device,
      mobile,
      collapse,
      foldSideBar,
      openSideBar,
      toggleDevice,
      themeLayout
    };
  }
});
</script>

<style lang="scss" scoped>
.vue-admin-better-wrapper {
  //position: relative;
  width: 100%;
  height: 100%;

  [class*='vab-layout-'] {
    :deep() {
      .vab-layout-header {
        box-shadow: $base-box-shadow;
      }
    }

    &.fixed {
      padding-top: $base-nav-height + $base-tabs-height;
    }

    &.fixed.no-tabs-bar {
      padding-top: $base-nav-height;
    }
  }

  :deep() {
    .fixed-header {
      position: fixed;
      // z-index: $base-z-index - 1;
      top: 0;
      right: 0;
      width: 100%;
    }

    .vab-main {
      position: relative;
      width: auto;
      margin-left: var(--el-left-menu-width);

      &.is-collapse-main {
        margin-left: $base-left-menu-width-min;

        .fixed-header {
          width: $base-right-content-width-min;
        }
      }

      &:not(.is-collapse-main) {
        .fixed-header {
          width: calc(100% - var(--el-left-menu-width));
        }
      }
    }
  }

  /* 手机端开始 */
  &.mobile {
    :deep() {
      .vab-layout-vertical {
        .el-scrollbar.vab-side-bar.is-collapse {
          width: 0;
        }

        .vab-main {
          margin-left: 0;

          .fixed-header {
            width: 100%;
          }
        }
      }

      /* 隐藏分页和页码跳转 */
      .el-pager,
      .el-pagination__jump {
        display: none;
      }
    }
  }

  /* 手机端结束 */
}
</style>
