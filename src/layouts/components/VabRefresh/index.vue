<script setup>
import { $pub } from '@/plugin/mitter.js';
import useSettingsStore from '@/store/modules/settings.js';

const settingsStore = useSettingsStore();
const { theme } = storeToRefs(settingsStore);

const refreshRoute = () => {
  $pub('reload-router-view');
};
</script>

<template>
  <div>
    <svg-icon v-if="theme.showRefresh" icon="line-refresh" @click="refreshRoute" />
  </div>
</template>
