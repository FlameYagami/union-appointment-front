<template>
  <el-switch
    v-model="modelValue"
    :active-value="props.activeValue"
    :inactive-value="props.inactiveValue"
    @change="switchChange"
  />
</template>

<script setup>
defineOptions({ name: 'EasySwitch' });
const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: '0',
    required: true
  },
  /** switch 状态为 on 时的值 **/
  activeValue: {
    type: [String, Number, Boolean],
    default: '1'
  },
  /** switch 状态为 off 时的值 **/
  inactiveValue: {
    type: [String, Number, Boolean],
    default: '0'
  },
  /** switch 状态为 on 时的提示 **/
  activeTip: {
    type: [String],
    default: '',
    required: true
  },
  /** switch 状态为 off 时的提示 **/
  inactiveTip: {
    type: [String],
    default: '',
    required: true
  },
  /** 请求参数 **/
  queryParam: {
    type: [Object, Array, String, Number],
    default: () => ({})
  },
  /** 请求方法 **/
  queryApi: {
    type: Function,
    default: () => () => {}
  },
  /** switch切换前的回调 返回 false 则阻止后续执行 **/
  beforeChange: {
    type: Function,
    default: () => () => true
  },
  /** 绑定之所在的对象 **/
  data: {
    data: Object,
    default: () => ({})
  }
});
const emit = defineEmits(['update:modelValue']);
import { $modal } from '@/plugin/modal.js';

const modelValue = computed({
  get() {
    return props.modelValue !== props.inactiveValue && props.modelValue !== props.activeValue
      ? props.inactiveValue
      : props.modelValue;
  },
  set(value) {
    emit('update:modelValue', value);
  }
});

function switchChange(val) {
  let isRun = true;
  if (props.beforeChange) isRun = props.beforeChange(props.data);
  if (isRun === false) {
    modelValue.value = val === props.activeValue ? props.inactiveValue : props.activeValue;
    // 若 switch切换前的回调 返回 false 则 终止后续代码执行
    return;
  }
  const text = modelValue.value === props.activeValue ? props.inactiveTip : props.activeTip;
  $modal
    .confirm(text)
    .then(() => props.queryApi(props.queryParam))
    .then(() => {
      $modal.msgSuccess('操作成功');
    })
    .catch(() => {
      modelValue.value = val === props.activeValue ? props.inactiveValue : props.activeValue;
    });
}
</script>

<style lang="scss" scoped></style>
