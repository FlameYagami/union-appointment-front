<template>
  <el-select v-model="selectValue" clearable :filter-method="filterOptions" placeholder="请选择" filterable>
    <el-option v-for="item in showOptions" :key="item.value" :label="item[labelAlias]" :value="item.value">
      <template #default>
        <slot :dict="item" :label="item[keywordLabelAlias]" name="option-default">
          {{ item[keywordLabelAlias] }}
        </slot>
      </template>
    </el-option>
  </el-select>
</template>

<script setup>
import { debounceHandler } from '@/utils/tool/tool.js';

defineOptions({ name: 'CtFilterSelect' });

const props = defineProps({
  options: { type: Array, required: true },
  placeholder: { type: String, default: '请选择' },
  labelAlias: { type: String, default: '' },
  showLabelAlias: { type: String, default: '' },
  keywordLabelAlias: { type: String, default: '' },
  optionUnshiftIndex: { type: Boolean, default: true },
  prefix: { type: Function, default: (option, idx) => `${idx + 1}.` }
});

const selectValue = defineModel('modelValue', { type: String, default: '' });
let rawOptions = [];
const showOptions = ref([]);

const labelAlias = props.labelAlias || 'label';
const showLabelAlias = props.showLabelAlias || 'label';
const keywordLabelAlias = props.keywordLabelAlias || props.optionUnshiftIndex ? 'keywordLabel' : 'label';

const reg = /^\d+\./;
const formatSelectOptions = (options) => {
  const formated = options.every((item) => reg.test(item.label));
  if (formated) return options;
  return props.optionUnshiftIndex
    ? options.map((item, index) => {
        item[keywordLabelAlias] = `${props.prefix(item, index)}${item[showLabelAlias]}`;
        return item;
      })
    : options;
};

const filterOptions = debounceHandler((val) => {
  showOptions.value = !val ? [...rawOptions] : rawOptions.filter((item) => item[keywordLabelAlias].includes(val));
}, 500);

watch(
  () => props.options,
  (newVal) => {
    rawOptions = formatSelectOptions(newVal);
    filterOptions();
  },
  { deep: true }
);

onMounted(() => {
  if (Array.isArray(props.options)) {
    rawOptions = formatSelectOptions(props.options);
    filterOptions();
  }
});
</script>

<style scoped lang="scss"></style>
