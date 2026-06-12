<script setup>
import { useFullscreen } from '@vueuse/core';

import useSettingsStore from '@/store/modules/settings.js';

defineOptions({ name: 'VabFullScreen' });

const { isFullscreen, toggle } = useFullscreen();

const settingsStore = useSettingsStore();
const { theme, fullScreen } = storeToRefs(settingsStore);
const { changeFullScreen } = settingsStore;

async function toggleFull() {
  await toggle();
  changeFullScreen(isFullscreen.value);
}

onMounted(() => {
  isFullscreen.value = fullScreen.value;
});
</script>

<template>
  <div>
    <svg-icon
      v-if="theme.showFullScreen"
      :icon="fullScreen ? 'line-full-screen-exit' : 'line-full-screen'"
      @click="toggleFull"
    />
  </div>
</template>
