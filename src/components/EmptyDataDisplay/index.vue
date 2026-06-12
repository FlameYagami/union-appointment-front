<template>
  <div class="empty-data-display-container">
    <!--<img alt="无数据" class="empty-data" src="@/assets/images/empty_images/empty-data.png" />-->
    <img alt="无数据" class="empty-data" src="@/assets/images/empty_images/data_empty.png" />
  </div>
</template>

<script setup>
defineOptions({ name: 'EmptyDataDisplay' });
</script>

<style lang="scss" scoped>
.empty-data-display-container {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;

  .empty-data {
    width: 40vh;
    height: auto;
  }
}
</style>
