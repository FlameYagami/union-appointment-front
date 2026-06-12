<script setup>
import useSettingsStore from '@/store/modules/settings.js';

const settingsStore = useSettingsStore();
const { collapse } = storeToRefs(settingsStore);
const { toggleCollapse } = settingsStore;
</script>

<template>
  <span class="fold-unfold">
    <svg-icon :icon="collapse ? 'line-unfold' : 'line-fold'" :size="20" @click="toggleCollapse" />
  </span>
</template>

<style lang="scss" scoped>
.fold-unfold {
  display: flex;
  justify-content: center;
  align-items: center;
  color: var(--el-color-grey);
  cursor: pointer;
}
</style>
