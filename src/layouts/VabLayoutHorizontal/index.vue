<!-- 横向布局 -->
<script setup>
import VabAppMain from '@/layouts/components/VabAppMain/index.vue';
import VabHeader from '@/layouts/components/VabHeader/index.vue';
import VabTabs from '@/layouts/components/VabTabs/index.vue';
import { LAYOUT } from '@/meta/system.js';
import { $pub } from '@/plugin/mitter.js';

defineOptions({
  name: 'VabLayoutHorizontal'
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
  $pub('toggle-layouts-complete', LAYOUT.HORIZONTAL.code);
});
</script>

<template>
  <div :class="{ fixed: fixedHeader, 'no-tabs-bar': !showTabs }" class="vab-layout-horizontal">
    <div :class="{ 'fixed-header': fixedHeader }" class="vab-layout-header">
      <vab-header layout="horizontal" />
      <vab-tabs v-if="showTabs" />
    </div>
    <vab-app-main />
  </div>
</template>

<style lang="scss" scoped>
.vab-layout-horizontal {
  height: 100%;

  .vab-layout-header {
    :deep(.vab-tabs) {
      box-shadow: $base-box-shadow;
    }
  }

  :deep(.vab-app-main) {
    width: 100vw;
    height: 100%;

    #app-main-section {
      padding: $base-gap-lg;

      & > [class*='-container'] {
        min-width: $base-app-min-width;
        height: calc(#{$base-keep-alive-height} - #{$base-gap-lg} * 2);
      }
    }
  }

  &.no-tabs-bar {
    :deep(.vab-app-main) {
      & > #app-main-section {
        & > [class*='-container'] {
          height: calc(#{$base-keep-alive-height} + #{$base-tabs-height} - #{$base-gap-lg} * 2);
        }
      }
    }
  }

  @media (width <= 1200px) {
    :deep(.logo-container) {
      .title {
        display: none;
      }
    }
  }
}
</style>
