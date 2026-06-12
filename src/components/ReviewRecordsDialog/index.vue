<template>
  <custom-dialog ref="customDialogRef" hide-confirm width="1000">
    <review-records ref="reviewRecordsRef" :columns-config="columnConfig" :query-api="getReviewLog" />
  </custom-dialog>
</template>

<script setup>
import { useDict } from '@/utils/dict/index.js';

defineOptions({ name: 'ReviewRecordsDialog' });
const props = defineProps({
  queryApi: {
    type: Function,
    required: true
  }
});
const { review_action, sum_review_desc, review_desc } = useDict('review_action', 'sum_review_desc', 'review_desc');
const customDialogRef = ref(null);
const reviewRecordsRef = ref(null);

const columnConfig = ref([
  {
    label: '审核动作',
    prop: 'currentReviewStatus',
    minWidth: 180
  },
  {
    label: '操作人',
    prop: 'creator',
    minWidth: 120
  },
  {
    label: '状态',
    prop: 'reviewAction',
    dictOptions: review_action,
    minWidth: 120
  },
  {
    label: '审核意见',
    prop: 'reviewContent',
    minWidth: 120
  },
  {
    label: '操作时间',
    prop: 'createTime',
    width: 180
  },
  {
    label: '下一节点操作角色',
    prop: 'reviewRole',
    minWidth: 160
  }
]);
const getReviewLog = async (reportId) => {
  try {
    const result = await props.queryApi(reportId);
    const reviewDescMap = toValue(review_desc).reduce((acc, cur) => {
      cur.value.split('#').forEach((k) => {
        acc[k] = cur.label;
      });
      return acc;
    }, {});

    const sumReviewDescMap = toValue(sum_review_desc).reduce((acc, cur) => {
      cur.value.split('#').forEach((k) => {
        acc[k] = cur.label;
      });
      return acc;
    }, {});

    result.data.forEach((item) => {
      if (item.bizType === '1') {
        item.currentReviewStatus = reviewDescMap[item.currentReviewStatus];
      } else if (item.bizType === '2') {
        item.currentReviewStatus = sumReviewDescMap[item.currentReviewStatus];
      }
    });

    return result;
  } catch (error) {
    console.warn(error);
  }
};

const showReviewRecords = (reportId) => {
  customDialogRef.value.dialogVisible({
    title: '审核记录',
    loadData: async () => {
      reviewRecordsRef.value.getRecords(reportId);
    }
  });
};

defineExpose({
  showReviewRecords
});
</script>

<style lang="scss" scoped></style>
