<template>
  <el-pagination
    v-model:current-page="currentPage"
    v-model:page-size="pageSize"
    :hide-on-single-page="hideOnSinglePage"
    :background="background"
    :layout="layout"
    :page-sizes="pageSizes"
    :pager-count="pagerCount"
    :total="total"
    class="pagination-container"
    @size-change="handleSizeChange"
    @current-change="handleCurrentChange"
  />
</template>

<script setup>
defineOptions({ name: 'Pagination' });

const props = defineProps({
  total: { required: true, type: Number },
  page: { type: Number, default: 1 },
  limit: { type: Number, default: 20 },
  pageSizes: { type: Array, default: () => [10, 20, 30, 50] },
  /**
   * 移动端页码按钮的数量端默认值5
   */
  pagerCount: { type: Number, default: document.body.clientWidth < 992 ? 5 : 7 },
  layout: { type: String, default: 'total, sizes, prev, pager, next, jumper' },
  background: { type: Boolean, default: false },
  /**
   * 当只有一页时隐藏分页
   */
  hideOnSinglePage: { type: Boolean, default: false },
  sizeChange: { type: Function, default: null },
  currentChange: { type: Function, default: null }
});

const emit = defineEmits(['update:limit', 'update:page', 'pagination']);
const currentPage = computed({
  get() {
    return props.page;
  },
  set(val) {
    emit('update:page', val);
  }
});
const pageSize = computed({
  get() {
    return props.limit;
  },
  set(val) {
    emit('update:limit', val);
  }
});

function handleSizeChange(val) {
  if (currentPage.value * val > props.total) {
    currentPage.value = 1;
  }
  if (props.sizeChange instanceof Function) {
    props.sizeChange();
  } else {
    emitPagination();
  }
}

function handleCurrentChange(val) {
  if (props.currentChange instanceof Function) {
    props.currentChange();
  } else {
    emitPagination();
  }
}

function emitPagination() {
  emit('pagination');
}
</script>

<style lang="scss" scoped>
@use 'sass:math';

.el-pagination.pagination-container {
  justify-content: flex-end;
  height: $pagination-height;
  margin: 0 !important;
  padding: math.div($base-gap-lg, 2) 0;
  background: #fff;
}
</style>
