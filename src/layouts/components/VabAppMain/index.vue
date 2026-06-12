<script setup>
import VabFooter from '@/layouts/components/VabFooter/index.vue';
import VabRouterView from '@/layouts/components/VabRouterView/index.vue';
import useSettingsStore from '@/store/modules/settings.js';

defineOptions({ name: 'VabAppMain' });
const route = useRoute();

const settingStore = useSettingsStore();
const { theme } = storeToRefs(settingStore);

watch(
  () => theme.value.showFooter,
  (newVal) => {
    if (!newVal) {
      useCssVar('--base-footer-height', null).value = '0px';
    } else {
      useCssVar('--base-footer-height', null).value = '55px';
    }
  },
  { immediate: true }
);
</script>

<template>
  <div class="vab-app-main">
    <section id="app-main-section">
      <vab-router-view />
    </section>
    <vab-footer v-if="theme.showFooter" />
  </div>
</template>
