<!--分栏布局 -->
<script setup>
import VabAppMain from '@/layouts/components/VabAppMain/index.vue';
import { LAYOUT } from '@/meta/system.js';
import { $pub } from '@/plugin/mitter.js';

defineOptions({
  name: 'VabLayoutFullScreen'
});

onMounted(() => {
  $pub('toggle-layouts-complete', LAYOUT.FULL_SCREEN.code);
});
</script>

<template>
  <div class="vab-layout-full-screen">
    <vab-app-main />
  </div>
</template>

<style lang="scss" scoped>
.vab-layout-full-screen {
  width: 100vw;
  height: 100vh;
}
</style>
