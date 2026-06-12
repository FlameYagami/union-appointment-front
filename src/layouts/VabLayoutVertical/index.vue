<!-- 纵向布局 -->
<script setup>
import VabAppMain from '@/layouts/components/VabAppMain/index.vue';
import VabNav from '@/layouts/components/VabNav/index.vue';
import VabSideBar from '@/layouts/components/VabSideBar/index.vue';
import VabTabs from '@/layouts/components/VabTabs/index.vue';
import useSettingsStore from '@/store/modules/settings.js';

defineOptions({
  name: 'VabLayoutVertical'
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

const settingsStore = useSettingsStore();
const { foldSideBar } = settingsStore;
</script>

<template>
  <div
    :class="{
      fixed: fixedHeader,
      'no-tabs-bar': !showTabs
    }"
    class="vab-layout-vertical"
  >
    <vab-side-bar />
    <div v-if="device === 'mobile' && !collapse" class="v-modal" @click="foldSideBar"></div>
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
        <vab-nav />
        <vab-tabs v-show="showTabs" />
      </div>
      <vab-app-main />
    </div>
  </div>
</template>
