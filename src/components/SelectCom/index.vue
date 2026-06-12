<template>
  <div class="select-com">
    <QueryForm
      v-if="!!slots['query-form']"
      :form-model="queryParams"
      :button-full-width="false"
      @query-handler="getList"
    >
      <slot :select-com-get-list="getList" :select-com-query-params="queryParams" name="query-form"></slot>
    </QueryForm>
    <CustomTable
      v-loading="loading"
      :columns="columns"
      :data="dataList"
      :query-params="queryParams"
      :selection-handler="selectionHandler"
      hide-operate-col
    />

    <pagination
      v-if="!props.hidePagination"
      v-show="total > 0"
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNum"
      :total="total"
      @pagination="getList"
    />
  </div>
</template>

<script setup>
defineOptions({ name: 'SelectCom' });
const props = defineProps({
  /**
   * 请求数据的方法 需要返回 {data, total(若 hidePagination 为false)}
   */
  getQuery: {
    type: Function,
    default: new Promise((resolve) => resolve([])),
    required: true
  },
  /**
   * 获取表格列 的方法
   */
  getColumns: {
    type: Function,
    default: () => () => [],
    required: true
  },
  /**
   * 获取请求方法参数的方法
   */
  getParams: {
    type: Function,
    default: () => () => ({})
  },
  /**
   * 是否隐藏 分页组件
   */
  hidePagination: {
    type: Boolean,
    default: false
  }
});
const slots = defineSlots();

const selected = ref([]);
const dataList = ref([]);
const loading = ref(false);
const total = ref(0);
const columns = ref([]);
const queryParams = ref({});

function getList() {
  loading.value = true;
  props.getQuery(queryParams.value).then((res) => {
    dataList.value = res.data;
    total.value = res.total || 0;
    loading.value = false;
  });
}

function selectionHandler(selection) {
  selected.value = selection;
}

function submit() {
  return selected.value;
}

onMounted(() => {
  columns.value = props.getColumns();
  if (!props.hidePagination) {
    queryParams.value = {
      pageNum: 1,
      pageSize: 10
    };
  }
  Object.assign(queryParams.value, props.getParams());
  getList();
});

defineExpose({
  submit
});
</script>

<style lang="scss" scoped>
.select-com {
  display: flex;
  flex-direction: column;

  .query-form {
    height: 48px;
    padding-bottom: $base-gap-md;
  }

  :deep(.custom-table) {
    $table-max-height: calc(var(--dialog-body-max-height) - 48px - var(--scroll-vertical-gap) * 2 - $pagination-height);

    .el-table__inner-wrapper {
      .el-table__body-wrapper {
        max-height: calc($table-max-height - 40px);

        .el-scrollbar,
        .el-scrollbar__wrap {
          max-height: inherit;
        }
      }
    }
  }
}
</style>

<style lang="scss">
.el-dialog__body:has(> .ct-scroll) {
  .ct-scroll {
    .ct-scroll-wrap {
      overflow-x: hidden;

      .ct-scroll-view {
        height: 100%;

        .select-com {
          height: 100%;
        }
      }
    }
  }
}
</style>
