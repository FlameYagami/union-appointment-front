<template>
  <div class="app-container">
    <IconSelect enable-copy />
  </div>
</template>

<script setup>
defineOptions({ name: 'ToolSelectIconPage' });
</script>

<style lang="scss" scoped>
:deep(.icon-body) {
  height: 100% !important;

  .icon-list {
    padding: $base-gap-lg 10px;
    gap: 15px;
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));

    .icon-list-item__inner {
      .svg-icon {
        font-size: 36px !important;
      }

      span {
        font-size: 18px !important;
      }
    }
  }
}
</style>
