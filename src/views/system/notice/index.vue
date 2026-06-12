<template>
  <div class="app-container">
    <QueryForm v-show="showSearch" :form-model="queryParams" @query-handler="handleQuery">
      <el-form-item label="公告标题" prop="noticeTitle">
        <el-input
          v-model.trim="queryParams.noticeTitle"
          clearable
          placeholder="请输入公告标题"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="创建人" prop="creator">
        <el-input v-model.trim="queryParams.creator" clearable placeholder="请输入创建人" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="类型" prop="noticeType">
        <el-select v-model="queryParams.noticeType" clearable placeholder="公告类型">
          <el-option v-for="dict in notice_type" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
    </QueryForm>

    <div class="app-container__content">
      <TableToolbar v-model:show-search="showSearch" @queryTable="getList">
        <template #toolbar-start>
          <el-button v-hasPermi="['server:sys-notice:add']" icon="Plus" plain type="primary" @click="handleAdd"
            >新增
          </el-button>
          <el-button
            v-hasPermi="['server:sys-notice:delete']"
            :disabled="!checkedRows.length"
            icon="Delete"
            plain
            type="danger"
            @click="handleDelete"
            >删除
          </el-button>
        </template>
      </TableToolbar>

      <custom-table
        v-model:selected-rows="checkedRows"
        v-loading="loading"
        :columns="columns"
        :data="dataList"
        operate-col-width="80"
      >
        <template #operate-col="{ row }">
          <ct-table-operate-button
            v-if="row.canModify"
            v-hasPermi="['server:sys-notice:edit']"
            text="修改"
            icon="Edit"
            @click="handleUpdate(row)"
          />
          <ct-table-operate-button
            v-if="row.canModify"
            v-hasPermi="['server:sys-notice:delete']"
            text="删除"
            icon="Delete"
            @click="handleDelete(row)"
          />
        </template>
      </custom-table>

      <pagination
        v-show="total > 0"
        v-model:limit="queryParams.pageSize"
        v-model:page="queryParams.pageNum"
        :total="total"
        @pagination="getList"
      />
    </div>

    <custom-dialog ref="customDialogRef">
      <template #default="{ param }">
        <notice-detail ref="noticeDetailRef" :is-info="param.isInfo" />
      </template>
    </custom-dialog>
  </div>
</template>

<script setup>
import { addNotice, delNotice, listNotice, updateNotice } from '@/api/system/notice.js';
import { $modal } from '@/plugin/modal.js';
import { useDict } from '@/utils/dict/index.js';
import { formatCreateBy } from '@/utils/index.js';
import NoticeDetail from '@/views/system/notice/components/NoticeDetail.vue';

defineOptions({ name: 'SystemNoticePage' });

const { data_status, notice_type, yes_or_no, notice_scope } = useDict(
  'data_status',
  'notice_type',
  'yes_or_no',
  'notice_scope'
);

const dataList = ref([]);
const loading = ref(true);
const checkedRows = ref([]);
const showSearch = ref(true);
const total = ref(0);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  noticeTitle: undefined,
  createBy: undefined,
  dataStatus: undefined,
  creator: undefined
});
const formModel = ref({});
const formRules = ref({});

const columns = ref([
  { label: '公告标题', prop: 'noticeTitle', minWidth: 120, clickHandler: handleView },
  { label: '公告类型', prop: 'noticeType', width: 80, dictOptions: notice_type },
  { label: '开始时间', prop: 'noticeStartTime', width: 180 },
  { label: '结束时间', prop: 'noticeEndTime', width: 180 },
  { label: '状态', prop: 'dataStatus', width: 80, dictOptions: data_status },
  { label: '创建人', prop: 'createBy', minWidth: 120, format: formatCreateBy },
  { label: '创建时间', prop: 'createTime', width: 180 }
]);

const customDialogRef = ref(null);
const noticeDetailRef = ref(null);

/** 查询公告列表 */
function getList() {
  loading.value = true;
  listNotice(queryParams.value).then((response) => {
    dataList.value = response.data;
    total.value = response.total;
    loading.value = false;
  });
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 新增按钮操作 */
function handleAdd() {
  customDialogRef.value.dialogVisible({
    title: '添加公告',
    confirm: (done) => {
      noticeDetailRef.value.validate().then((data) => {
        addNotice(data).then(() => {
          $modal.msgSuccess('新增成功');
          getList();
          done();
        });
      });
    }
  });
}

/**修改按钮操作 */
function handleUpdate(row) {
  customDialogRef.value.dialogVisible({
    title: '修改公告',
    loadData: async () => noticeDetailRef.value.getDetail(row.id),
    confirm: (done) => {
      noticeDetailRef.value.validate().then((data) => {
        updateNotice(data).then(() => {
          $modal.msgSuccess('修改成功');
          getList();
          done();
        });
      });
    }
  });
}

function handleView({ row }) {
  customDialogRef.value.dialogVisible({
    title: '查看公告',
    param: { isInfo: true },
    loadData: () => noticeDetailRef.value.getDetail(row.id),
    hideConfirm: true
  });
}

/** 删除按钮操作 */
function handleDelete(row) {
  const id = row.id ? [row.id] : checkedRows.value.map((item) => item.id);
  const text = row.id ? row.noticeTitle : '所选的';

  $modal
    .confirm(`是否确认删除[${text}]数据项？`)
    .then(() => delNotice(id))
    .then(() => {
      getList();
      $modal.msgSuccess('删除成功');
    })
    .catch(() => {});
}

onActivated(() => {
  getList();
});
</script>
