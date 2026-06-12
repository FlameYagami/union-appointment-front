<script setup>
import { translate } from '@/i18n/index.js';
import VabThemeDrawer from '@/layouts/components/VabTheme/components/VabThemeDrawer.vue';
import useSettingsStore from '@/store/modules/settings.js';

defineOptions({
  name: 'VabThemeSetting'
});

const settingsStore = useSettingsStore();
const { theme } = storeToRefs(settingsStore);
const themeSettingRef = ref(null);

const handleOpenTheme = () => {
  themeSettingRef.value.handleOpenTheme();
};
</script>

<template>
  <ul v-if="theme.showThemeSetting" class="vab-theme-setting">
    <li @click="handleOpenTheme">
      <a>
        <svg-icon icon="line-brush" />
        <p>{{ translate('主题配置') }}</p>
      </a>
    </li>
  </ul>
  <vab-theme-drawer ref="themeSettingRef" />
</template>

<style lang="scss" scoped>
@use 'sass:color';

.vab-theme-setting {
  position: fixed;
  top: 50%;
  right: 0;
  z-index: $base-z-index - 2;
  margin: 0;
  padding: 10px 0 0;
  text-align: center;
  background: var(--el-color-white);
  border: 1px solid $base-border-color;
  box-shadow: 0 0 50px 0 rgb(82, 63, 105, 15%);
  transform: translateY(-50%);
  border-bottom-left-radius: $base-border-radius-md;
  border-top-left-radius: $base-border-radius-md;
  cursor: pointer;

  > li {
    display: flex;
    justify-content: center;
    align-items: center;
    margin: 0;
    padding: 0 8px 10px 10px;
    list-style: none;

    &:nth-child(2) {
      .svg-icon {
        animation: rotate 6s linear infinite;
      }
    }

    $colors: (
      1: #3698fd,
      2: #1bc3bb,
      3: #faa500,
      4: #b37feb,
      5: #ef4c5d
    );

    @each $key, $color in $colors {
      &:nth-child(#{$key}) {
        a {
          color: $color;
          background: color.mix($base-color-white, $color, 90%);
          transition:
            color 0.15s ease,
            background-color 0.15s ease,
            border-color 0.15s ease,
            box-shadow 0.15s ease,
            -webkit-box-shadow 0.15s ease;

          &:hover {
            color: var(--el-color-white);
            background: $color;
          }
        }
      }
    }

    a {
      display: inline-block;
      width: 60px;
      height: 60px;
      text-align: center;
      background: #f6f8f9;
      border-radius: $base-border-radius-md;
      padding-top: 10px;

      p {
        margin: 0;
        padding: 0;
        font-size: $base-font-size-sm;
        line-height: 25px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  }
}
</style>
