<script setup>
import { translate } from '@/i18n/index.js';
import useSettingsStore from '@/store/modules/settings.js';

defineOptions({ name: 'VabSubMenu' });

const props = defineProps({
  itemOrMenu: { type: Object, required: true }
});

const settingsStore = useSettingsStore();
const { theme } = storeToRefs(settingsStore);
</script>

<template>
  <el-sub-menu :index="`${itemOrMenu.path}_${itemOrMenu.meta.id}`" :teleported="theme.layout !== 'horizontal'">
    <template #title>
      <svg-icon
        v-if="itemOrMenu.meta.icon && itemOrMenu.meta.parentId === '1000000000000000000'"
        :icon="itemOrMenu.meta.icon"
        :title="translate(itemOrMenu.meta.title)"
        class="menu-title-icon"
      />
      <span :title="translate(itemOrMenu.meta.title)">
        {{ translate(itemOrMenu.meta.title) }}
      </span>
    </template>
    <slot></slot>
  </el-sub-menu>
</template>

<style lang="scss" scoped>
.menu-title-icon {
  margin-right: $base-icon-spec;
}
</style>
