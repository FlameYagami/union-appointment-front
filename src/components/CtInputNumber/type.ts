import type { InputNumberProps } from 'element-plus';

export type CtInputNumberModelValueType = number | string | undefined;

export interface CtInputNumberProps extends InputNumberProps {
  modelValue: CtInputNumberModelValueType;
  /** @description 默认值 **/
  defaultValue?: number | undefined;
  /** @description 小数位是否去除尾随零 **/
  stripTrailingZero?: boolean;
  /** @description modelValue的小数位是否去除尾随零 **/
  modelValueStripTrailingZero?: boolean;
  /** @description 保留小数位数,控制最多可保留的小数位数 **/
  precision?: number;
}

export type CtInputNumberEmits = (e: 'update:modelValue', val: CtInputNumberModelValueType) => void;
