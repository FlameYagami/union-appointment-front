<!--使用该组件时 如需修改样式尽量使用内部的css变量修改-->
<template>
  <div
    ref="ctScrollRef"
    :class="{
      'scrollbar-on-left': scrollbarOnLeft,
      'scrollbar-on-top': scrollbarOnTop
    }"
    :style="{
      '--scroll-x': scrollX ? 'auto' : 'hidden',
      '--scroll-y': scrollY ? 'auto' : 'hidden'
    }"
    class="ct-scroll"
  >
    <div ref="ctScrollWrapRef" class="ct-scroll-wrap">
      <slot v-if="slots['scroll-view']" name="scroll-view" view-class="ct-scroll-view"></slot>
      <div v-else class="ct-scroll-view">
        <slot></slot>
      </div>
    </div>
  </div>
</template>

<script setup>
import { debounceHandler, hasScrollbar } from '@/utils/tool/tool.js';

defineOptions({ name: 'CtScroll' });
const props = defineProps({
  height: {
    type: [Number, String],
    default: ''
  },
  maxHeight: {
    type: [Number, String],
    default: ''
  },
  scrollbarOnLeft: {
    type: Boolean,
    default: false
  },
  scrollbarOnTop: {
    type: Boolean,
    default: false
  },
  scrollX: {
    type: Boolean,
    default: false
  },
  scrollY: {
    type: Boolean,
    default: true
  }
});

const slots = useSlots();
const ctScrollRef = ref(null);
const ctScrollWrapRef = ref(null);

watchEffect(() => {
  if (ctScrollWrapRef.value instanceof HTMLElement) {
    if (!!props.height) {
      useCssVar('--ct-scroll-wrap-height', ctScrollWrapRef.value).value =
        typeof props.height === 'number' ? props.height + 'px' : props.height;
    }
    if (!!props.maxHeight) {
      useCssVar('--ct-scroll-wrap-max-height', ctScrollWrapRef.value).value =
        typeof props.maxHeight === 'number' ? props.maxHeight + 'px' : props.maxHeight;
    }
  }
});

/**
 * 判断是否有滚动条
 */
const judgeScrollbar = debounceHandler(() => {
  nextTick(() => {
    if (ctScrollRef.value instanceof HTMLElement) {
      // 这里直接操作元素, 防止在onUpdate中调用时无限调用造成死循环
      hasScrollbar(ctScrollWrapRef.value, 'vertical')
        ? ctScrollRef.value.classList.add('has-scrollbar-y')
        : ctScrollRef.value.classList.remove('has-scrollbar-y');

      hasScrollbar(ctScrollWrapRef.value, 'horizontal')
        ? ctScrollRef.value.classList.add('has-scrollbar-x')
        : ctScrollRef.value.classList.remove('has-scrollbar-x');
    }
  });
}, 500);

const resetScrollStyle = () => {
  judgeScrollbar();
};

/**
 *
 * @param x
 * @param y
 * @param increment 是否增量
 */
const handleScrollTo = (x, y, increment) => {
  let _x = x,
    _y = y;
  if (increment) {
    const scrollTop = ctScrollWrapRef.value.scrollTop;
    const scrollLeft = ctScrollWrapRef.value.scrollLeft;
    _x = scrollLeft + _x;
    _y = scrollTop + _y;
  }
  ctScrollWrapRef.value.scrollTo(_x, _y);
};

const handleScrollToEnd = (key) => {
  if (key === 'x') {
    ctScrollWrapRef.value.scrollLeft = ctScrollWrapRef.value.scrollWidth;
  } else if (key === 'y') {
    ctScrollWrapRef.value.scrollTop = ctScrollWrapRef.value.scrollHeight;
  } else {
    ctScrollWrapRef.value.scrollTo(ctScrollWrapRef.value.scrollWidth, ctScrollWrapRef.value.scrollHeight);
  }
};

useEventListener(window, 'resize', () => {
  judgeScrollbar();
});

onMounted(() => {
  const observer = new MutationObserver(() => {
    judgeScrollbar();
  });
  observer.observe(ctScrollWrapRef.value, {
    /* 观察目标子节点的变化，是否有添加或者删除 */
    childList: true,
    /* 观察属性变动 */
    attributes: true,
    /* 观察后代节点，默认为 false */
    subtree: true,
    attributeFilter: ['style'],
    attributeOldValue: true
  });
  judgeScrollbar();
});
onUpdated(() => {
  judgeScrollbar();
});

provide('scroll-to-end', handleScrollToEnd);
provide('scroll-to', handleScrollTo);

defineExpose({
  resetScrollStyle,
  handleScrollTo,
  handleScrollToEnd
});
</script>

<style lang="scss" scoped>
.ct-scroll {
  /* 滚动容器横向间距 */
  --scroll-horizontal-gap: var(--app-container-gap);

  /* 滚动容器纵向间距 */
  --scroll-vertical-gap: var(--app-container-gap);

  /* 滚动容器上间距 */
  --scroll-top-gap: var(--scroll-vertical-gap);

  /* 滚动容器下间距 */
  --scroll-bottom-gap: var(--scroll-vertical-gap);

  /* 滚动容器右间距 */
  --scroll-right-gap: var(--scroll-horizontal-gap);

  /* 滚动容器左间距 */
  --scroll-left-gap: var(--scroll-horizontal-gap);

  /* 滚动条内间距 */
  --scrollbar-inside-gap: #{$base-gap-mini};

  /* 滚动条横向内间距 */
  --scrollbar-inside-horizontal-gap: var(--scrollbar-inside-gap);

  /* 滚动条纵向内间距 */
  --scrollbar-inside-vertical-gap: var(--scrollbar-inside-gap);

  /* 滚动条宽度 */
  --scroll-width: #{$scrollbar-width};

  /* 有水平滚动条时 .ct-scroll 的 padding-bottom */
  --has-scrollbar-x-padding-bottom: 0px;

  // 使用伪元素挡住 因wrap元素的的padding而露出的view元素
  --scrollbar-inside-bg-color: #fff;

  @mixin pseudo-element-occlusion {
    position: absolute;
    z-index: 1;
    display: block;
    background-color: var(--scrollbar-inside-bg-color);
    content: '';
  }

  position: relative;
  z-index: 0;
  padding: var(--scroll-top-gap) var(--scroll-right-gap) var(--scroll-bottom-gap) var(--scroll-left-gap);
  overflow: hidden;

  .ct-scroll-wrap {
    position: relative;
    z-index: 0;
    height: var(--ct-scroll-wrap-height, 100%);
    max-height: var(--ct-scroll-wrap-max-height, unset);
    font-size: 0;
    overflow: var(--scroll-x, hidden) var(--scroll-y, hidden);

    :deep(.ct-scroll-view) {
      z-index: 0;
      display: block;
      min-width: 100%;
      font-size: $base-font-size-md;
    }
  }

  // 有竖向滚动条时的样式处理
  &.has-scrollbar-y {
    padding-right: calc(var(--scroll-right-gap) - var(--scrollbar-inside-horizontal-gap) - var(--scroll-width));

    // 使用伪元素挡住 因wrap元素的的padding而露出的view元素
    &::before {
      @include pseudo-element-occlusion;

      top: var(--scroll-top-gap);
      right: calc(var(--scroll-right-gap) - var(--scrollbar-inside-horizontal-gap));
      bottom: calc(var(--scroll-bottom-gap) - var(--scrollbar-inside-horizontal-gap));
      width: var(--scrollbar-inside-horizontal-gap);
    }

    .ct-scroll-wrap {
      padding-right: var(--scrollbar-inside-horizontal-gap);
    }

    &.scrollbar-on-left {
      padding-left: calc(var(--scroll-left-gap) - var(--scrollbar-inside-horizontal-gap) - var(--scroll-width));
      padding-right: var(--scroll-right-gap);

      // 使用伪元素挡住 因wrap元素的的padding而露出的view元素
      &::before {
        top: calc(var(--scroll-top-gap) - var(--scrollbar-inside-horizontal-gap));
        right: var(--scroll-right-gap);
        left: calc(var(--scroll-left-gap) - var(--scrollbar-inside-horizontal-gap));
      }

      .ct-scroll-wrap {
        transform: rotateY(180deg);

        :deep(.ct-scroll-view) {
          transform: rotateY(180deg);
        }
      }
    }
  }

  // 有水平滚动条时的样式处理
  &.has-scrollbar-x {
    --has-scrollbar-x-padding-bottom: calc(
      var(--scroll-bottom-gap) - var(--scrollbar-inside-vertical-gap) - var(--scroll-width)
    );

    padding-bottom: var(--has-scrollbar-x-padding-bottom);

    // 使用伪元素挡住 因wrap元素的的padding而露出的view元素
    &::after {
      @include pseudo-element-occlusion;

      right: calc(var(--scroll-right-gap) - var(--scrollbar-inside-vertical-gap));
      bottom: calc(var(--scroll-bottom-gap) - var(--scrollbar-inside-vertical-gap));
      left: var(--scroll-left-gap);
      height: var(--scrollbar-inside-vertical-gap);
    }

    .ct-scroll-wrap {
      padding-bottom: var(--scrollbar-inside-vertical-gap);
    }

    &.scrollbar-on-top {
      padding-bottom: var(--scroll-bottom-gap);
      padding-top: calc(var(--scroll-top-gap) - var(--scrollbar-inside-vertical-gap) - var(--scroll-width));

      // 使用伪元素挡住 因wrap元素的的padding而露出的view元素
      &::after {
        top: calc(var(--scroll-top-gap) - var(--scrollbar-inside-vertical-gap));
        bottom: calc(var(--scroll-bottom-gap));
        left: calc(var(--scroll-left-gap) - var(--scrollbar-inside-vertical-gap));
      }

      .ct-scroll-wrap {
        transform: rotateX(180deg);

        :deep(.ct-scroll-view) {
          transform: rotateX(180deg);
        }
      }
    }
  }

  &.has-scrollbar-y.scrollbar-on-left.has-scrollbar-x.scrollbar-on-top {
    .ct-scroll-wrap {
      transform: rotateY(180deg) rotateX(180deg);

      :deep(.ct-scroll-view) {
        transform: rotateY(180deg) rotateX(180deg);
      }
    }
  }
}
</style>
