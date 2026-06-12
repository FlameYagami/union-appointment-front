<template>
  <div
    :class="{ 'hide-header': hideHeader, 'hide-scroll': hideScroll, [`toolbar-on-${toolbarPosition}`]: true }"
    class="info-container"
  >
    <div v-if="!hideHeader" class="info-container__header">
      <div class="info-container__header-wrapper">
        <p class="info-container__title">{{ title || route.meta.title }}</p>
        <div v-if="toolbarPosition === 'header'" class="info-container__toolbar">
          <slot name="header-toolbar-buttons"></slot>
          <el-button @click="backHandler">关闭</el-button>
        </div>
      </div>
    </div>
    <template v-if="hideScroll">
      <slot
        v-if="hideHeader"
        :back-handler="backHandler"
        name="content"
        header-class="info-container__header"
        content-class="info-container__content"
      ></slot>

      <div v-else class="info-container__content">
        <slot :back-handler="backHandler" name="content"></slot>
      </div>
    </template>
    <ct-scroll v-else class="info-container__content">
      <slot :back-handler="backHandler" name="content"></slot>
    </ct-scroll>
    <div v-if="toolbarPosition === 'footer'" class="info-container__toolbar">
      <slot name="header-toolbar-buttons"></slot>
      <el-button @click="backHandler">关闭</el-button>
    </div>
  </div>
</template>

<script setup>
import useTabsStore from '@/store/modules/tabs.js';
import { injectKey_backHandler } from '@/utils/injectKey/index.js';

defineOptions({ name: 'InfoContainer' });
const props = defineProps({
  title: { type: String, default: '' },
  backTo: { type: [Object, null], default: null },
  hideHeader: { type: Boolean, default: false },
  hideScroll: { type: Boolean, default: false },
  backFn: { type: Function, default: null },
  /**
   * 工具栏的位置 默认在header
   * header: 在header
   * footer: 在footer
   */
  toolbarPosition: { type: String, default: 'header' }
});

const route = useRoute();

function backHandler() {
  const obj = props.backTo ? { to: props.backTo } : {};

  if (props.backFn instanceof Function) {
    props.backFn(handleBack);
  } else {
    handleBack();
  }

  function handleBack() {
    useTabsStore().delVisitedRoute(obj);
  }
}

provide(injectKey_backHandler, backHandler);

defineExpose({
  back: backHandler
});
</script>

<style lang="scss" scoped>
.info-container {
  height: 100%;

  :deep(.info-container__header) {
    height: var(--info-container-header-height);
    padding: var(--app-container-gap) var(--app-container-gap) 0;

    &::after {
      display: block;
      width: 100%;
      height: 1px;
      padding: $base-gap-mini 0 calc($base-gap-sm - 1px);
      background-clip: content-box;
      background-image: linear-gradient(to bottom, #ccc, #eee);
      content: '';
    }

    & .info-container__header-wrapper {
      display: flex;
      justify-content: space-between;

      .info-container__title {
        font-size: 18px;
        font-weight: 900;
        line-height: 32px;
      }

      .info-container__toolbar {
        display: flex;
        justify-content: flex-end;
        gap: var(--app-container-gap);

        .el-button {
          margin: 0;
        }
      }
    }
  }

  :deep(.info-container__content) {
    height: calc(var(--app-section-content-height) - var(--info-container-header-height));
    padding-bottom: var(--app-container-gap);

    &.ct-scroll {
      --scroll-vertical-gap: 0;
      --scroll-bottom-gap: var(--app-container-gap);
    }
  }

  &.hide-header {
    :deep(.info-container__content) {
      &.ct-scroll {
        height: 100%;

        --scroll-top-gap: var(--app-container-gap);
      }
    }
  }

  &.hide-scroll {
    :deep(.info-container__content) {
      overflow: hidden;
    }
  }

  &.toolbar-on-footer {
    :deep(.info-container__content) {
      &.ct-scroll {
        height: calc(100% - var(--info-container-header-height));
      }
    }

    .info-container__toolbar {
      display: flex;
      justify-content: center;
      align-items: center;
      height: var(--info-container-header-height);
    }
  }
}
</style>
