<template>
  <div :class="`is-${props.textPosition}`" class="ct-divider">
    <div class="ct-divider__separator"></div>
    <p class="ct-divider__text">
      <slot></slot>
    </p>
  </div>
</template>

<script setup>
defineOptions({ name: 'CtDivider' });
const props = defineProps({
  /**
   * 分隔线内容的位
   * {"start" | "center" | "end"}
   */
  textPosition: {
    type: String,
    default: 'start'
  } // /**
  //  * 设置分割线方向
  //  * 'horizontal' | 'vertical'
  //  */
  // direction: {
  //   type: String,
  //   default: "horizontal"
  // },
  // /**
  //  * 设置分隔符样式
  //  * 'none' | 'solid' | 'hidden' | 'dashed'
  //  */
  // borderStyle: {
  //   type: String,
  //   default: "solid"
  // }
});
</script>

<style lang="scss" scoped>
.ct-divider {
  position: relative;
  display: flex;
  justify-content: var(--ct-divider-align, flex-start);
  align-items: center;
  width: 100%;
  height: 40px;

  &.is-start {
    --ct-divider-align: flex-start;
  }

  &.is-center {
    --ct-divider-align: center;
  }

  &.is-end {
    --ct-divider-align: flex-end;
  }

  .ct-divider__text {
    position: absolute;
    margin: 0 $base-gap-lg * 2;
    padding: 0 $base-gap-lg;
    font-weight: 700;
    background-color: #fff;
  }

  .ct-divider__separator {
    width: 100%;
    height: 0;
    border-top: 1px solid var(--el-border-color);
  }
}
</style>
