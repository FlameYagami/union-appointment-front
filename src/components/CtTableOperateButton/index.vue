<template>
  <ct-button
    :type="type"
    :title="text"
    :content="text"
    text
    :class="btnClas"
    :enable-tooltip="false"
    :disabled="isDisabled"
    class="ct-table-operate-button"
    @click="$emit('click', $event)"
  />
</template>

<script setup>
defineOptions({ name: 'CtTableOperateButton', inheritAttrs: false });

const props = defineProps({
  text: { type: String, default: '' },
  icon: { type: String, default: '' },
  className: { type: String, default: '' },
  type: { type: String, default: 'primary' },
  disabled: { type: Boolean, default: false },
  /* 禁用是否允许鼠标事件 */
  mouseOnDisabled: { type: Boolean, default: false }
});

defineEmits(['click']);

const isDisabled = computed(() => props.disabled && !props.mouseOnDisabled);

const btnClas = computed(() => {
  const arr = [props.className];
  if (props.disabled && props.mouseOnDisabled) {
    arr.push('mouse-on-disabled');
  }
  return arr.join(' ');
});
</script>

<style scoped lang="scss">
.ct-table-operate-button {
  // --el-button-bg-color: transparent;
  // --el-button-hover-bg-color: transparent;
  // --el-button-hover-bg-color: var(--el-color-primary-light-8);
  // --el-fill-color-light: transparent;
  // --el-fill-color: var(--el-color-primary-light-8);
  // --el-fill-color-light: var(--el-color-primary-light-9);
  // @include test-bg(red);
  // --el-button-text-color: var(--el-color-primary);
  // --el-button-bg-color: var(--el-color-primary-light-9);
  // --el-button-border-color: var(--el-color-primary-light-5);
  // --el-button-hover-text-color: var(--el-color-primary-light-5);
  // --el-button-hover-bg-color: var(--el-color-primary);
  // --el-button-hover-border-color: var(--el-color-primary);
  // --el-button-active-text-color: var(--el-color-white);

  &.mouse-on-disabled,
  &.is-disabled {
    color: $base-color-text-placeholder !important;
  }
}
</style>
