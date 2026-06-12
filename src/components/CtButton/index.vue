<template>
  <el-button
    v-text-tooltip="{ content: content, disabled: !enableTooltip }"
    :class="{ 'icon-btn': iconBtn }"
    :loading="loading"
    class="ct-button"
    v-bind="_elButtonProps"
    @click="clickHandler"
  >
    <template v-if="icon || slots.icon" #icon>
      <component :is="icon" v-if="isElementPlusIcon(icon)" />
      <svg v-else>
        <use :xlink:href="`#icon-${icon}`" />
      </svg>
    </template>
    <template v-if="title || content || slots.default" #default>
      <slot name="default">{{ title }}</slot>
    </template>
    <template v-if="slots.loading" #loading>
      <slot name="loading"></slot>
    </template>
  </el-button>
</template>

<script setup>
import vTextTooltip from '@/directive/common/text-tooltip.js';
import { isElementPlusIcon } from '@/utils/icon/loadElementIcon.js';
import { debounceHandler, throttleHandler } from '@/utils/tool/tool.js';

defineOptions({ name: 'CtButton' });
const props = defineProps({
  /* ElButton 自带的属性 */
  size: { type: String, default: 'default' },
  type: { type: String, default: 'default' },
  /* 是否为朴素按钮 */
  plain: { type: Boolean, default: false },
  /* 是否为文字按钮 */
  text: { type: Boolean, default: false },
  /* 是否显示文字按钮背景颜色 */
  bg: { type: Boolean, default: false },
  /* 是否为链接按钮 */
  link: { type: Boolean, default: false },
  /* 是否为圆角按钮 */
  round: { type: Boolean, default: false },
  /* 是否为圆形按钮 */
  circle: { type: Boolean, default: false },
  /* 按钮是否为禁用状态 */
  disabled: { type: Boolean, default: false },
  /* ElButton 自带的属性 结束 */

  /* ELTooltip 自带的属性 开始  */
  content: { type: String, default: '' },
  /* Tooltip 组件出现的位置 */
  placement: { type: String, default: 'top' },
  showAfter: { type: Number, default: 500 },
  /* ELTooltip 自带的属性 结束  */

  /* CtButton 属性 */
  /* 按钮文本 */
  title: { type: String, default: '' },
  icon: { type: String, default: '' },
  iconBtn: { type: Boolean, default: false },
  /* 启用防抖 */
  debounce: { type: Boolean, default: true },
  /* 防抖处理时长 */
  debounceDelay: { type: Number, default: 500 },
  /* 防抖是否立即执行 */
  debounceImmediate: { type: Boolean, default: true },
  /* 启用节流 */
  throttle: { type: Boolean, default: false },
  /* 节流处理时长 */
  throttleDelay: { type: Number, default: 2000 },
  /* 节流是否延迟执行 */
  throttleDelayed: { type: Boolean, default: false },
  /* 启用文字提示 */
  enableTooltip: { type: Boolean, default: false }
});

const emit = defineEmits(['click']);
const slots = useSlots();
const loading = ref(false);
const _elButtonProps = ref({});
const _elTooltipProps = ref({});

const elTooltipRef = ref(null);

watchEffect(() => {
  const config = {
    size: props.size,
    type: props.type,
    plain: props.plain,
    text: props.text,
    bg: props.bg,
    link: props.link,
    round: props.round,
    circle: props.circle,
    disabled: props.disabled
  };

  if (props.iconBtn) {
    config.plain = true;
    config.text = true;
  }

  _elButtonProps.value = config;
});

watchEffect(() => {
  _elTooltipProps.value = {
    content: props.content || props.title,
    placement: props.placement,
    showAfter: props.showAfter
  };
});

const startLoading = () => {
  if (!loading.value) loading.value = true;
  setTimeout(() => {
    elTooltipRef.value?.hide();
  }, 200);
};

const doneLoading = () => {
  if (loading.value) loading.value = false;
};

let _clickHandler = () => {};

const clickHandler = (event) => {
  _clickHandler(event);
};

const _handler = (event) => {
  emit('click', {
    event,
    startLoading,
    doneLoading
  });
};

onMounted(() => {
  if (props.throttle) {
    _clickHandler = throttleHandler(_handler, props.throttleDelay, props.throttleDelayed);
  } else if (props.debounce) {
    _clickHandler = debounceHandler(_handler, props.debounceDelay, props.debounceImmediate);
  }
});
</script>

<style lang="scss">
.ct-button {
  &:not(.icon-btn) {
    & > span {
      font-size: $base-font-size-md;
    }
  }

  &.icon-btn {
    width: 24px;
    height: 24px;
    padding: 0;

    /* color: var(--el-color-primary); */

    /*     &:not(.is-disabled):focus,
    &:not(.is-disabled):hover {
    --el-fill-color-light: var(--el-color-primary-light-9);
    } */

    & > span {
      margin: 0;
    }
  }

  &.is-text {
    padding: 0 4px;

    /*     &:not(.is-disabled) {
      color: $base-color-primary;

      &:focus,
      &:hover {
        color: color.mix(#fff, $base-color-primary, 50%);
      }
    } */
  }
}
</style>
