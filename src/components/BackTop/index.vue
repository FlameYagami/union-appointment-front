<template>
  <div class="page-content-scroll">
    <el-backtop :bottom="80" :right="80" target=".page-content-scroll" />
    <slot></slot>
  </div>
</template>

<script setup></script>

<style lang="scss" scoped>
.page-content-scroll {
  // 必须撑满屏幕
  position: absolute;
  inset: 0;
  overflow-x: hidden;
}
</style>
