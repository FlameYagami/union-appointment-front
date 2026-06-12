<template>
  <router-view v-if="!showLayout" />
  <Layout v-else />
</template>

<script setup>
import { notLayoutRoutes } from '@/config/router.config.js';
import Layout from '@/layouts/index.vue';
import { $cache } from '@/plugin/cache.js';
import useSettingsStore from '@/store/modules/settings.js';
import { useDetectUserSwitching } from '@/utils/hooks/useDetectUserSwitching.js';
import { useElementPlusButton } from '@/utils/hooks/useElementPlusButton.js';

const route = useRoute();
const showLayout = computed(() => {
  return !notLayoutRoutes.includes(route.name);
});

useDetectUserSwitching();
useElementPlusButton();
onMounted(() => {
  useSettingsStore().setDefaultTheme();
});
onBeforeMount(() => {
  $cache.remove($cache.page);
});
</script>
