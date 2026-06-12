<!--综合布局 -->
<script setup>
import VabAppMain from '@/layouts/components/VabAppMain/index.vue';
import VabNav from '@/layouts/components/VabNav/index.vue';
import VabSideBar from '@/layouts/components/VabSideBar/index.vue';
import VabTabs from '@/layouts/components/VabTabs/index.vue';
import { LAYOUT } from '@/meta/system.js';
import { $pub } from '@/plugin/mitter.js';

defineOptions({
  name: 'VabLayoutComprehensive'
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
  $pub('toggle-layouts-complete', LAYOUT.COMPREHENSIVE.code);
});
</script>

<template>
  <div
    :class="{
      fixed: fixedHeader,
      'no-tabs-bar': !showTabs
    }"
    class="vab-layout-comprehensive"
  >
    <vab-side-bar layout="comprehensive" />
    <div
      :class="{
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
        <vab-nav layout="comprehensive" />
        <vab-tabs v-show="showTabs" />
      </div>
      <vab-app-main />
    </div>
  </div>
</template>
