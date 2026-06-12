<!-- 互斥的多选框 -->
<template>
  <el-checkbox-group v-model="checkedList">
    <template v-for="item in options" :key="item.value">
      <el-checkbox
        v-if="mutexArr.includes(item.value)"
        :disabled="checkedList.length > 0 && !includeMutex && !onlyIncludeMutexExclude"
        :label="item.label"
        :value="item.value"
      >
        <slot :data="item" name="default">{{ item.label }}</slot>
      </el-checkbox>
      <el-checkbox v-else-if="mutexExclude.includes(item.value)" :label="item.label" :value="item.value">
        <slot :data="item" name="default">{{ item.label }}</slot>
      </el-checkbox>
      <el-checkbox v-else :disabled="checkedList.length > 0 && includeMutex" :label="item.label" :value="item.value">
        <slot :data="item" name="default">{{ item.label }}</slot>
      </el-checkbox>
    </template>
  </el-checkbox-group>
</template>

<script setup>
defineOptions({ name: 'CtMutexCheckboxGroup' });

const props = defineProps({
  options: { type: Array, default: () => [], required: true },
  mutexArr: { type: Array, default: () => [], required: true },
  mutexExclude: { type: Array, default: () => [] }
});

const checkedList = defineModel('modelValue', { type: Array, default: () => [], required: true });
const includeMutex = computed(() => checkedList.value.some((item) => props.mutexArr.includes(item)));
/* 仅包含互斥忽略的选项 */
const onlyIncludeMutexExclude = computed(() => checkedList.value.every((item) => props.mutexExclude.includes(item)));
</script>

<style lang="scss" scoped></style>
