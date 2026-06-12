<!--常规布局 -->
<script setup>
import VabAppMain from '@/layouts/components/VabAppMain/index.vue';
import VabHeader from '@/layouts/components/VabHeader/index.vue';
import VabSideBar from '@/layouts/components/VabSideBar/index.vue';
import VabTabs from '@/layouts/components/VabTabs/index.vue';
import { LAYOUT } from '@/meta/system.js';
import { $pub } from '@/plugin/mitter.js';

defineOptions({
  name: 'VabLayoutCommon'
});

defineProps({
  collapse: {
    type: Boolean,
    default() {
      return false;
    }
  },
  fixedHeader: {
    type: Boolean,
    default() {
      return true;
    }
  },
  showTabs: {
    type: Boolean,
    default() {
      return true;
    }
  },
  device: {
    type: String,
    default() {
      return 'desktop';
    }
  }
});

onMounted(() => {
  $pub('toggle-layouts-complete', LAYOUT.COMMON.code);
});
</script>

<template>
  <div
    :class="{
      fixed: fixedHeader,
      'no-tabs-bar': !showTabs,
      'is-side-bar-collapse': collapse
    }"
    class="vab-layout-common"
  >
    <div :class="{ 'fixed-header': fixedHeader }" class="vab-layout-header">
      <vab-header layout="common" />
      <vab-tabs v-if="showTabs" layout="common" />
      <vab-side-bar layout="common" />
    </div>
    <vab-app-main />
  </div>
</template>

<style lang="scss" scoped>
.vab-layout-common {
  height: 100%;
  padding-left: $base-left-menu-width;

  .vab-layout-header {
    :deep(.vab-header) {
      .vab-main {
        width: 100%;
      }

      .right-panel {
        .right-panel__start {
          justify-content: flex-start;
        }
      }
    }

    :deep(.vab-tabs) {
      margin-left: $base-left-menu-width;
    }
  }

  :deep(.vab-app-main) {
    width: calc(100vw - #{$base-left-menu-width});
    padding-left: 0;

    & > #app-main-section {
      height: var(--app-section-height);

      & > [class*='-container'] {
        min-width: calc(#{$base-app-min-width} - #{$base-left-menu-width});
      }
    }
  }

  &.is-side-bar-collapse {
    padding-left: $base-left-menu-width-min;

    :deep(.vab-tabs) {
      margin-left: $base-left-menu-width-min;
    }

    :deep(.vab-app-main) {
      width: calc(100vw - #{$base-left-menu-width-min});

      & > #app-main-section {
        & > [class*='-container'] {
          min-width: calc(#{$base-app-min-width} - #{$base-left-menu-width-min});
        }
      }
    }
  }
}
</style>
