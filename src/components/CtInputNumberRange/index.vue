<template>
  <div class="ct-input-number-range">
    <ct-input-number v-model="startNum" v-bind="startNumberProps" />
    <span class="number-range-separator">{{ separator }}</span>
    <ct-input-number v-model="endNum" v-bind="endNumberProps" />
    <el-form-item :prop="startNumAlias" style="display: none" />
    <el-form-item :prop="endNumAlias" style="display: none" />
  </div>
</template>

<script lang="ts" setup>
import type { CtInputNumberProps } from '@/components/CtInputNumber/type';
import { $lodash } from '@/plugin/tool.js';

interface NumberRangeProps extends Omit<CtInputNumberProps, 'modelValue'> {
  separator?: string;
  startPlaceholder?: string;
  endPlaceholder?: string;
  startNumAlias?: string;
  endNumAlias?: string;
}

defineOptions({ name: 'CtInputNumberRange' });
const props = withDefaults(defineProps<NumberRangeProps>(), {
  separator: '-',
  startPlaceholder: '最小值',
  endPlaceholder: '最大值',
  startNumAlias: 'startNum',
  endNumAlias: 'endNum',
  defaultValue: undefined
});
const startNum = defineModel('startNum', { required: true });

const endNum = defineModel('endNum', { required: true });

const arr = ['separator', 'startNumAlias', 'endNumAlias'];
const startNumberProps = computed(() => ({ ...$lodash.omit(props, arr), placeholder: props.startPlaceholder }));
const endNumberProps = computed(() => ({ ...$lodash.omit(props, arr), placeholder: props.endPlaceholder }));
</script>

<style lang="scss" scoped>
.ct-input-number-range {
  display: flex;
  align-items: center;
  gap: $base-gap-mini;
}
</style>
