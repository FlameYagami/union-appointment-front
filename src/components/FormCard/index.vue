<template>
  <div ref="formCardRef" v-element-size="[handleResize, { width: 'auto', height: 0 }]" class="form-card">
    <div v-if="title" class="form-card__header">
      <slot :title="title" :title-class="titleClass" name="title">
        <span :class="titleClass">{{ title }}</span>
      </slot>
      <div v-if="slots['header-btn']" class="form-card__header-btn">
        <slot name="header-btn"></slot>
      </div>
    </div>
    <div class="form-card__content">
      <slot></slot>
    </div>
  </div>
</template>

<script setup>
import { vElementSize } from '@vueuse/components';

import { debounceHandler } from '@/utils/tool/tool.js';

defineOptions({ name: 'FormCard' });
const props = defineProps({
  title: { type: String, default: '' }
});

const slots = useSlots();
const formCardRef = ref(null);
const titleClass = 'form-card__header-title';

const handleResize = debounceHandler((rect) => {
  const _width = rect?.width;
  /* 以360px为一个基础单元计算 */
  let colCount = '2';
  if (!_width) {
    colCount = '2';
  } else {
    const _colCount = Math.floor(_width / 320);
    colCount = (_colCount <= 1 ? 1 : _colCount).toString();
    // if (_width > 1080) {
    //   colCount = '3';
    // } else if (_width > 640) {
    //   colCount = '2';
    // } else {
    //   colCount = '1';
    // }
  }
  useCssVar('--form-card-grid-col-count', formCardRef.value).value = colCount;
}, 300);

onMounted(() => {
  const rect = formCardRef.value?.getBoundingClientRect();
  if (rect.width) handleResize({ width: rect.width });
});
</script>

<style lang="scss" scoped>
.form-card {
  --form-card-header-height: 36px;
  // 横向间距
  --form-card-gap-horizontal: #{$base-gap-xxl};
  // 竖直间距
  --form-card-gap-vertical: #{$base-gap-md};
  --form-card-padding-horizontal: #{$base-gap-md};
  --form-card-padding-vertical: #{$base-gap-sm};

  $title-icon-width: 4px;
  $form-item-padding: 10px;
  $card-border-radius: 0;
  $input-height: var(--el-input-height);

  margin: 0;
  border-radius: $card-border-radius;

  :deep(.form-card__header) {
    display: flex;
    align-items: center;
    padding: var(--form-card-padding-vertical) var(--form-card-padding-horizontal) 0;

    .form-card__header-title {
      display: flex;
      align-items: center;
      height: var(--form-card-header-height);
      font-size: 16px;
      font-weight: 900;
      line-height: var(--form-card-header-height);
      color: #000;

      &::before {
        display: inline-block;
        width: 4px;
        height: 20px;
        background-color: $base-color-primary;
        border-radius: 6px;
        clear: both;
        content: '';
        margin-right: $form-item-padding;
      }
    }

    &:has(.form-card__header-btn) {
      justify-content: space-between;
    }

    .form-card__header-btn {
      display: flex;
      align-items: center;
      margin-left: $base-gap-lg;

      & > div {
        margin: 0;
      }
    }
  }

  :deep(.form-card__content) {
    display: grid;
    padding: var(--form-card-padding-horizontal) var(--form-card-padding-vertical);

    /* 让项目自动填充 尽量填满 */
    //grid-auto-flow: row dense;
    gap: var(--form-card-gap-vertical) var(--form-card-gap-horizontal);
    // grid-template-columns: repeat(var(--form-card-grid-col-count, 3), minmax(320px, 1fr));
    grid-template-columns: repeat(var(--form-card-grid-col-count, 3), minmax(240px, 1fr));

    @mixin grid-item-css {
      border-radius: $card-border-radius;

      /* 让grid容器子元素 单独占一行 */
      &.alone-row {
        grid-column: 1 / -1;
      }
    }

    @mixin form-item-css {
      display: flex;
      margin-bottom: 0;

      .el-form-item__content {
        height: max-content;
      }

      &.is-error {
        padding-bottom: $base-gap-md;
      }
    }

    & > .grid-item,
    & > div {
      @include grid-item-css;

      & > .el-form-item {
        @include form-item-css;
      }
    }

    .el-form-item {
      @include grid-item-css;
      @include form-item-css;
    }
  }

  &.grid-alone-row {
    .form-card__content {
      grid-template-columns: 1fr !important;
    }
  }

  &:has(> .form-card__header) {
    .form-card__content {
      padding: $base-gap-mini var(--form-card-padding-horizontal) var(--form-card-padding-vertical);
    }
  }
}
</style>
