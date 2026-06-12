<template>
  <div class="review-records">
    <CustomTable :columns="columns" :data="dataList" hide-operate-col />
  </div>
</template>

<script setup>
defineOptions({ name: 'ReviewRecords' });
const props = defineProps({
  queryApi: { type: Function, required: true },
  columnsConfig: { type: Array, default: () => [] }
});
import { useDict } from '@/utils/dict/index.js';

const { review_action } = useDict('review_action');
const dataList = ref([]);
const columns = ref([
  {
    label: '操作人',
    prop: 'creator'
  },
  {
    label: '审核动作',
    prop: 'reviewAction',
    dictOptions: review_action
  },
  {
    label: '审核意见',
    prop: 'reviewContent'
  },
  {
    label: '操作时间',
    prop: 'createTime'
  }
]);

function getRecords(id) {
  if (props.columnsConfig?.length > 0) {
    columns.value = props.columnsConfig;
  }
  return props.queryApi(id).then((res) => {
    dataList.value = res.data;
  });
}

defineExpose({
  getRecords
});
</script>

<style lang="scss" scoped></style>
