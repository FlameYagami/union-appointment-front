<template>
  <div :class="{ 'is-text': props.text }" class="dict-tag">
    <template v-for="item in values" :key="item.label">
      <span v-if="item.colorType === 'default' || notColor" class="not-color">{{ item.label || emptyText }}</span>
      <el-tag
        v-else
        :class="{ [`is-${item.colorType}`]: !!item.colorType }"
        :type="getColorType(item.colorType)"
        :disable-transitions="true"
        :size="tagSize"
        >{{ item.label || emptyText }}
      </el-tag>
    </template>
    <span v-if="!values?.length">{{ emptyText }}</span>
  </div>
</template>

<script setup>
defineOptions({ name: 'DictTag' });
const props = defineProps({
  /** 字典选项 */
  options: { type: Array, default: null },
  /** 当前的值 */
  value: [Number, String, Array],
  colorType: { type: String, default: '' },
  label: { type: String, default: '' },
  emptyText: { type: String, default: '-' },
  tagSize: { type: String, default: '' },
  notColor: { type: Boolean, default: false },
  text: { type: Boolean, default: false }
});

const arr = ['success', 'info', 'warning', 'danger'];

const getColorType = (t) => {
  return !arr.includes(t) ? 'primary' : t;
};

const values = computed(() => {
  if (props.label) {
    return [{ label: props.label, colorType: props.colorType }];
  } else if (props.value !== null && typeof props.value !== 'undefined') {
    const valArr = Array.isArray(props.value) ? props.value : [String(props.value)];
    return props.options.filter((item) => valArr.includes(item.value));
  } else {
    return [];
  }
});
</script>

<style scoped lang="scss">
@use './dict-tag.confg.scss';

.dict-tag {
  font-size: 0;

  span {
    font-size: $base-font-size-sm;
    font-weight: 500;
  }

  .el-tag + .el-tag {
    margin-left: $base-gap-sm;
  }

  .not-color {
    font-size: $base-font-size-md;
  }

  &.is-text {
    :deep(.el-tag) {
      background-color: transparent;
      border: none;
    }
  }
}
</style>
