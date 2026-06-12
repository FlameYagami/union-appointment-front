<template>
  <el-form
    ref="formRef"
    :inline="true"
    :label-position="labelPosition"
    :label-width="labelWidth"
    :model="formModel"
    :rules="formRules"
    :class="{ 'button-full-width': isButtonFullWidth }"
    class="query-form"
    label-suffix=":"
    @submit.native.prevent
  >
    <div class="query-form__content">
      <slot></slot>
      <div v-if="enableAdvancedSearch" ref="expandCollapseContainerRef" class="expand-collapse__container">
        <div class="advanced-search expand-collapse__inner">
          <div class="advanced-search__content">
            <slot name="advanced-search"></slot>
          </div>
        </div>
      </div>
      <div v-if="showButton" class="query-from-button">
        <slot name="query-from-button-before"></slot>
        <template v-if="enableAdvancedSearch">
          <ct-button
            :class="{ 'is-expanded': advancedSearchVisible }"
            class="collapse-button"
            color="#fc673d"
            icon="line-collapse-expand-arrow-down"
            type="success"
            @click="showAdvancedSearch"
          >
            {{ advancedSearchVisible ? '收起' : '展开' }}
          </ct-button>
          <!--<ct-button icon="Refresh" @click="resetAdvancedSearch"> 高级搜索重置 </ct-button>-->
        </template>
        <ct-button icon="Search" type="primary" @click="emit('query-handler')">查询</ct-button>
        <ct-button icon="Refresh" @click="reset">重置</ct-button>
        <slot name="query-from-button-after"></slot>
      </div>
    </div>
  </el-form>
</template>

<script setup>
defineOptions({ name: 'QueryForm' });

const props = defineProps({
  formModel: { type: Object, require: true },
  formRules: { type: Object, default: () => ({}) },
  labelPosition: { type: String, default: 'left' },
  resetHandler: { type: [Function, null], default: null },
  showButton: { type: Boolean, default: true },
  labelWidth: { type: Number, default: 80 },
  /* 是否启用高级搜索 */
  enableAdvancedSearch: { type: Boolean, default: false },
  advancedSearchFields: { type: Array, default: [] },
  resetAdvancedSearchHandler: { type: [Function, null], default: null },
  /* 按钮是否占满宽度（独占一行） */
  buttonFullWidth: { type: Boolean, default: true }
});

const emit = defineEmits(['query-handler']);

const slots = useSlots();

/* 收起展开动画时长 */
const collapseDuration = 300;
const formRef = ref(null);

const advancedSearchVisible = ref(false);
const expandCollapseContainerRef = ref(null);

const isButtonFullWidth = computed(
  () => props.buttonFullWidth || (props.enableAdvancedSearch && advancedSearchVisible.value)
);

function showAdvancedSearch() {
  advancedSearchVisible.value = !advancedSearchVisible.value;
}

let hideTimer;

watchEffect(() => {
  /* 加上这一行是为了 收集 enableAdvancedSearch，从而监听它 */
  if (!props.enableAdvancedSearch) return;
  if (!expandCollapseContainerRef.value) return;
  if (hideTimer) {
    clearTimeout(hideTimer);
    hideTimer = null;
  }
  if (advancedSearchVisible.value) {
    /* 展开时需要先设置 display: grid 才能触发 transition */
    expandCollapseContainerRef.value.style.display = 'grid';
    setTimeout(() => {
      expandCollapseContainerRef.value.classList.add('is-visible');
    });
  } else {
    /* 收起时需要等待 transition 结束后再设置 display: none */
    expandCollapseContainerRef.value.classList.remove('is-visible');
    hideTimer = setTimeout(() => {
      expandCollapseContainerRef.value.style.display = 'none';
      clearTimeout(hideTimer);
      hideTimer = null;
    }, collapseDuration + 50);
  }
});

// function resetAdvancedSearch() {
//   if (props.advancedSearchFields?.length > 0) {
//     unref(formRef).resetFields(props.advancedSearchFields);
//     if (props.resetHandler instanceof Function) {
//       props.resetAdvancedSearchHandler(props.advancedSearchFields);
//     } else {
//       emit('query-handler');
//     }
//   } else {
//     console.error('请传入高级搜索字段');
//   }
// }

const reset = async () => {
  await formRef.value?.resetFields();
  if (props.resetHandler instanceof Function) {
    props.resetHandler();
  } else {
    emit('query-handler');
  }
};

onMounted(() => {
  useCssVar('--collapse-duration', formRef.value.$el).value = collapseDuration + 'ms';
});
</script>

<style lang="scss" scoped>
@use 'sass:color';

.query-form {
  --query-form-padding: var(--app-container-gap);
  $form-spec: $base-gap-sm;
  $query-form-content-max-height: 31vh;

  @mixin form-box {
    display: flex;
    flex-wrap: wrap;
    gap: $form-spec $base-gap-md;

    :deep(> .el-form-item) {
      width: 20%;
      min-width: 320px;
      max-width: 340px;
      height: max-content;
      margin: 0;
      padding: 0;
      overflow: hidden;
      vertical-align: middle;
    }
  }

  width: 100%;
  padding: var(--query-form-padding);
  background-color: #fff;
  border-radius: $base-border-radius-md;

  .query-form__content {
    position: relative;
    max-height: $query-form-content-max-height;
    margin-right: calc(-1 * #{$scrollbar-width});
    overflow: auto;
    padding-right: $scrollbar-width;

    @include form-box;
  }

  .expand-collapse__container {
    $collapse-duration: var(--collapse-duration, 300ms);

    display: none;
    width: 100%;
    transition:
      grid-template-rows $collapse-duration ease-in-out,
      opacity $collapse-duration ease-in-out;
    grid-template-rows: 0fr;

    .expand-collapse__inner {
      min-height: 0;
      overflow: hidden;
    }

    &:not(.is-visible) {
      opacity: 0;
      pointer-events: none;
    }

    &.is-visible {
      grid-template-rows: 1fr;
    }
  }

  .advanced-search {
    border-radius: $base-border-radius-sm;

    .advanced-search__content {
      @include form-box;
    }
  }

  :deep(.query-from-button) {
    position: sticky;
    right: 0;
    bottom: 0;
    z-index: 30;
    display: flex;
    justify-content: flex-end;
    width: max-content;
    gap: $form-spec $base-gap-md;
    margin-left: auto;
    margin-top: auto;

    .el-button {
      margin: 0;

      svg {
        transition: $base-transition;
      }

      &.collapse-button {
        --el-button-text-color: #fff !important;
        --el-button-hover-text-color: #fff !important;
      }
    }

    .collapse-button {
      &.is-expanded {
        svg {
          transform: rotate(-180deg);
        }
      }
    }
  }

  &.button-full-width {
    :deep(.query-from-button) {
      flex: 1 1 100%;
      background-color: #fff;
      margin-top: calc(-1 * $base-gap-sm);
      padding-top: $base-gap-sm;
    }
  }

  @keyframes advanced-search-collapse {
    0% {
      grid-template-rows: 0fr;
    }

    100% {
      grid-template-rows: 1fr;
    }
  }
}
</style>
