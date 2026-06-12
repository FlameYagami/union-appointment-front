<template>
  <el-input-number
    ref="elInputNumberRef"
    v-model="numVal"
    v-bind="elInputNumberProps"
    class="ct-input-number"
    align="left"
  />
</template>

<script lang="ts" setup>
import { type ElInputNumber, useFormItem } from 'element-plus';

import type {
  CtInputNumberEmits,
  CtInputNumberProps,
  CtInputNumberModelValueType as ModelValueType
} from '@/components/CtInputNumber/type';
import { $bigDecimalUtils, $lodash } from '@/plugin/tool.js';
import { convertNumber } from '@/utils/index.js';

defineOptions({ name: 'CtInputNumber', inheritAttrs: false });
const props = withDefaults(defineProps<CtInputNumberProps>(), {
  defaultValue: undefined,
  controls: false,
  stripTrailingZero: true,
  modelValueStripTrailingZero: false,
  precision: 0
});
const emit = defineEmits<CtInputNumberEmits>();
const attrs = useAttrs();

const numVal = computed<ModelValueType>({
  get() {
    // 保证输出的值一定是数字/字符串数字/默认值;防止绑定值因为类型转换而导致的错误;
    const va = convertNumber(props.modelValue, props.defaultValue);
    // 格式化数字，保留指定精度，根据是否去除尾随零输出字符串或数字;
    const vb = formatNumber(va);
    /* 保证初始化时，值与格式化后的值一致 */
    if (props.modelValue !== vb) emit('update:modelValue', vb);
    return va;
  },
  set(val) {
    emit('update:modelValue', formatNumber(val));
  }
});
/** modelValue的小数位是否去除尾随零 */
const _modelValueStripTrailingZero = computed(() => props.modelValueStripTrailingZero || props.stripTrailingZero);

const elInputNumberProps = computed(() => ({
  ...$lodash.omit(props, [
    'modelValue',
    'defaultValue',
    'stripTrailingZero',
    'modelValueStripTrailingZero',
    'precision'
  ]),
  ...attrs,
  precision: numPrecision.value
}));

const numPrecision = computed(() => {
  const { precision, stripTrailingZero } = props;
  return !stripTrailingZero ? precision : undefined;
});

function formatNumber(val: any): ModelValueType {
  return (
    !isEmpty(val)
      ? $bigDecimalUtils.toFixed(val, props.precision, _modelValueStripTrailingZero.value)
      : props.defaultValue
  ) as ModelValueType;
}

function isEmpty(val: any) {
  return !val && val !== 0;
}

const { formItem } = useFormItem();
const elInputNumberRef = ref<InstanceType<typeof ElInputNumber>>();

onMounted(() => {
  /*
   解决鼠标悬浮数字输入框时无法滚动页面的问题：
   该问题是因为【ElInputNumber】组件为了解决鼠标滚动导致【ElInputNumber】的绑定值变化，
   而给内部的【ElInput】组件使用了【@wheel.prevent】导致鼠标的滚轮事件被阻止了默认行为，
   为解决这个问题，这里给【ElNumberInput】里面【input】元素，添加【wheel】事件监听，
   */
  nextTick(() => {
    try {
      // @ts-ignore
      const elInputEl = unref(elInputNumberRef)?.$refs?.input?.input;
      if (elInputEl) {
        elInputEl.controller = false;
        elInputEl.addEventListener(
          'wheel',
          (e: WheelEvent) => {
            const validateState = formItem?.validateState;
            /* 判定输入框是否聚焦 */
            const focused = elInputEl === document.activeElement;

            /* 如果滚动前输入框已经聚焦, 则滚动就让输入框失焦, 滚动后恢复焦点*/
            if (focused) {
              elInputEl.blur();
              setTimeout(() => {
                elInputEl.focus();
              }, 100);

              /* 消除滚动失焦后触发的校验 */
              if (validateState !== 'error') {
                setTimeout(() => {
                  formItem?.clearValidate();
                });
              }
            }

            // 阻止向外传递（消除【.prevent】的影响）
            e.stopImmediatePropagation();
          },
          { capture: true }
        );

        /* 输入框失焦时触发校验 */
        elInputEl.addEventListener('blur', () => {
          formItem?.validate('blur');
        });
      }
    } catch (err) {
      console.warn(err);
    }
  });
});
</script>

<style lang="scss" scoped>
.ct-input-number {
  /* 隐藏数字输入框的增减按钮 */
  :deep(.el-input) {
    /* 隐藏数字输入框的增减按钮 */
    input[type='number']::-webkit-inner-spin-button,
    input[type='number']::-webkit-outer-spin-button {
      margin: 0;
      appearance: none;
    }

    /* Firefox */
    input[type='number'] {
      appearance: textfield;
    }
  }
}
</style>
