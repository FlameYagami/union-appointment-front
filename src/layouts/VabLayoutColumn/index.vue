<!--分栏布局 -->
<script setup>
import VabAppMain from '@/layouts/components/VabAppMain/index.vue';
import VabColumnBar from '@/layouts/components/VabColumnBar/index.vue';
import VabNav from '@/layouts/components/VabNav/index.vue';
import VabTabs from '@/layouts/components/VabTabs/index.vue';
import { LAYOUT } from '@/meta/system.js';
import { $pub } from '@/plugin/mitter.js';
import useSettingsStore from '@/store/modules/settings.js';

defineOptions({
  name: 'VabLayoutColumn'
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
  }
});

const settingsStore = useSettingsStore();
const { theme } = storeToRefs(settingsStore);

onMounted(() => {
  $pub('toggle-layouts-complete', LAYOUT.COLUMN.code);
});
</script>

<template>
  <div
    :class="{
      fixed: fixedHeader,
      'no-tabs-bar': !showTabs
    }"
    class="vab-layout-column"
  >
    <vab-column-bar />
    <div
      :class="{
        ['vab-main-' + theme.columnStyle]: true,
        'is-collapse-main': collapse
      }"
      class="vab-main"
    >
      <div
        :class="{
          'fixed-header': fixedHeader
        }"
        class="vab-layout-header"
      >
        <vab-nav />
        <vab-tabs v-show="showTabs" />
      </div>
      <vab-app-main />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.vab-layout-column {
  .vab-main {
    &.is-collapse-main {
      &.vab-main-horizontal {
        margin-left: $base-left-menu-width-min * 1.3;

        :deep() {
          .fixed-header {
            width: calc(100% - #{$base-left-menu-width-min} * 1.3);
          }
        }
      }
    }
  }
}
</style>
