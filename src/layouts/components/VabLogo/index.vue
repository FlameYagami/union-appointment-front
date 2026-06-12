<script setup>
import { isStaging } from '@/config/net.config.js';
import useSettingsStore from '@/store/modules/settings.js';

defineOptions({ name: 'VabLog' });

const settingsStore = useSettingsStore();
const { theme, logo, title } = storeToRefs(settingsStore);
</script>

<template>
  <div :class="{ ['logo-container-' + theme.layout]: true }" class="logo-container">
    <router-link to="/">
      <span v-if="!isStaging" class="logo">
        <img alt="logo" src="@/assets/images/logo/logo.png" />
      </span>
      <span class="title">{{ title }}</span>
    </router-link>
  </div>
</template>

<style lang="scss" scoped>
$login-size: 32px;

@mixin container {
  min-width: $login-size;

  & > a {
    display: flex;
    align-items: center;
    height: $base-header-height;
    line-height: $base-header-height;
    background: transparent !important;
  }
}

@mixin logo {
  width: $login-size;
  height: $login-size;
  vertical-align: middle !important;
}

@mixin title {
  font-size: 28px;
  font-weight: 400;
  line-height: $base-header-height;
  letter-spacing: 3px;
  color: $base-color-primary !important;
  background: transparent !important;
  font-family: YouSheBiaoTiHei, serif;
  text-overflow: ellipsis;
  vertical-align: middle;
  white-space: nowrap;
}

.logo-container {
  z-index: 9999 !important;

  &-horizontal,
  &-common {
    @include container;

    .logo {
      margin-right: $base-gap-lg;
      white-space: nowrap;

      svg,
      img {
        @include logo;
      }
    }

    .title {
      @include title;
    }
  }

  &-vertical,
  &-column,
  &-comprehensive,
  &-float {
    @include container;

    height: $base-logo-height;
    line-height: $base-logo-height;
    text-align: center;

    .logo {
      svg,
      img {
        @include logo;
      }
    }

    .title {
      @include title;

      max-width: calc(var(--el-left-menu-width) - 60px);
    }
  }

  &-column {
    background: $base-column-second-menu-background !important;

    .logo {
      position: fixed;
      top: 0;
      display: block;
      width: $base-left-menu-width-min;
      height: $base-logo-height;
      margin: 0;
      background: $base-column-first-menu-background;
    }

    .title {
      color: var(--el-color-black) !important;
      background: $base-column-second-menu-background !important;
      margin-left: $base-left-menu-width-min !important;
      padding-left: 15px;
      padding-right: 15px;

      @include title;
    }
  }
}
</style>
