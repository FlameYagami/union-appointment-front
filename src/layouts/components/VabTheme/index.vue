<script setup>
import { $pub } from '@/plugin/mitter.js';
import useSettingsStore from '@/store/modules/settings.js';

const settingsStore = useSettingsStore();
const { theme } = storeToRefs(settingsStore);

const handleOpenTheme = () => {
  $pub('theme');
};
</script>

<template>
  <div v-if="theme.showTheme">
    <svg-icon icon="line-brush" @click="handleOpenTheme" />
  </div>
</template>
