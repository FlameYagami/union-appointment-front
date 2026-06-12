<template>
  <div class="app-container">
    <slot :query-params="queryParams" :handle-query="handleQuery" name="query-form"></slot>

    <div class="app-container__content">
      <custom-table v-loading="loading" :columns="columns" :data="noticeList" operate-col-width="80">
        <template #noticeTitle="{ row }">
          <el-tag v-if="row.noticeTop === '1'" type="danger">置顶</el-tag>
          {{ row.noticeTitle }}
        </template>
        <template #operate-col="{ row }">
          <ct-table-operate-button
            v-hasPermi="['server:user-notice:info']"
            text="详细"
            icon="View"
            @click="handleView(row)"
          />
        </template>
      </custom-table>

      <pagination
        v-show="total > 0"
        v-model:limit="queryParams.pageSize"
        v-model:page="queryParams.pageNum"
        :total="total"
        :small="paginationSmall"
        @pagination="getList"
      />
    </div>

    <!-- 查看公告对话框 -->
    <custom-dialog ref="customDialogRef" title-align="center" hide-cancel class="notice-dialog">
      <template #header>
        <span class="el-dialog__title">
          <span>{{ form.noticeTitle }}</span>
          <dict-tag :options="notice_type" :value="form.noticeType" />
        </span>
      </template>
      <div class="notice-content" v-html="form.noticeContent"></div>
    </custom-dialog>
  </div>
</template>

<script setup>
import { getUserNotice, userListNotice } from '@/api/system/notice.js';
import { useDict } from '@/utils/dict/index.js';
import { formatCreateBy } from '@/utils/index.js';

defineOptions({ name: 'SystemNoticeTable' });

const props = defineProps({
  isCom: { type: Boolean, default: false },
  paginationSmall: { type: Boolean, default: false }
});

const { notice_type } = useDict('notice_type');

const noticeList = ref([]);
const open = ref(false);
const loading = ref(false);
const total = ref(0);
const title = ref('');
const customDialogRef = ref(null);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  noticeTitle: undefined,
  createBy: undefined,
  dataStatus: undefined,
  creator: undefined
});
const form = ref({});
const columns = ref([
  { label: '公告标题', prop: 'noticeTitle', minWidth: 120, align: 'left' },
  { label: '公告类型', prop: 'noticeType', width: 120, dictOptions: notice_type },
  { label: '创建人', prop: 'createBy', width: 150, format: formatCreateBy },
  { label: '创建时间', prop: 'createTime', width: 180 }
]);

/** 查询公告列表 */
function getList() {
  loading.value = true;
  userListNotice(queryParams.value).then((response) => {
    noticeList.value = response.data;
    total.value = response.total;
    loading.value = false;
  });
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/**查看按钮操作 */
function handleView(row) {
  getUserNotice({ id: row.id }).then((response) => {
    form.value = response.data;
    customDialogRef.value.dialogVisible();
  });
}

onActivated(() => {
  getList();
});
</script>

<style lang="scss">
.notice-dialog {
  .el-dialog__title {
    position: relative;

    .dict-tag {
      position: absolute;
      left: 0;
    }
  }
}
</style>
<style scoped lang="scss">
.notice-content {
  min-height: 100px;

  /* color: #606266 !important; */

  /* -webkit-text-fill-color: #606266 !important; */
  border-radius: var(--el-input-border-radius, var(--el-border-radius-base));
  overflow: hidden;
}
</style>
