<script setup>
import { useI18n } from 'vue-i18n';

import useSettingsStore from '@/store/modules/settings.js';

const { locale } = useI18n();

const route = useRoute();

const settingsStore = useSettingsStore();
const { theme } = storeToRefs(settingsStore);
const { changeLanguage } = settingsStore;

const handleCommand = (language) => {
  changeLanguage(language);
  locale.value = language;
};
</script>

<template>
  <el-dropdown v-if="theme.showLanguage" @command="handleCommand">
    <!--需要用div 包裹一层 否则会有概率 悬浮时出现黑边-->
    <div>
      <svg-icon color="#7d8392" icon="line-language" />
    </div>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item command="zh">中文简体</el-dropdown-item>
        <el-dropdown-item command="en">English</el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<style lang="css">
>>> .el-dropdown:focus-visible {
  outline: unset;
  outline: none;
}
</style>

<style lang="scss">
:deep(*) {
  .el-dropdown:focus {
    outline: none;
  }

  .el-dropdown:focus-visible {
    outline: unset;
    outline: none;
  }
}
</style>
