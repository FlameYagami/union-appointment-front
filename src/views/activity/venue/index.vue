<template>
  <div class="app-container">
    <QueryForm v-show="showSearch" :form-model="queryParams" :reset-handler="resetQuery" @query-handler="handleQuery">
      <el-form-item label="场地名称" prop="name">
        <el-input v-model="queryParams.name" clearable placeholder="请输入场地名称" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="场地类型" prop="venueType">
        <el-select v-model="queryParams.venueType" clearable placeholder="请选择场地类型">
          <el-option v-for="dict in venue_type" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
    </QueryForm>

    <div class="app-container__content">
      <TableToolbar v-model:columns="columns" v-model:show-search="showSearch" @queryTable="getList">
        <template #toolbar-start>
          <el-button v-hasPermi="['server:activity-venue:add']" type="primary" plain icon="Plus" @click="handleAdd">
            新增
          </el-button>
          <el-button
            v-hasPermi="['server:activity-venue:del']"
            :disabled="selectedRows.length === 0"
            type="danger"
            plain
            icon="Delete"
            @click="handleDelete"
          >
            删除
          </el-button>
        </template>
      </TableToolbar>

      <CustomTable
        v-model:selected-rows="selectedRows"
        v-loading="loading"
        :columns="columns"
        :data="list"
        :query-params="queryParams"
        operate-col-width="120"
      >
        <template #operate-col="{ row }">
          <ct-table-operate-button
            v-hasPermi="['server:activity-venue:edit']"
            text="修改"
            icon="Edit"
            @click="handleEdit(row)"
          />
          <ct-table-operate-button
            v-hasPermi="['server:activity-venue:info']"
            text="详情"
            icon="View"
            @click="handleInfo(row)"
          />
        </template>
      </CustomTable>

      <pagination
        v-show="total > 0"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        :total="total"
        @pagination="getList"
      />
    </div>

    <add-or-edit
      v-if="addOrEditVisible"
      ref="addOrEditRef"
      :title="addOrEditTitle"
      @refresh="getList"
      @close="addOrEditVisible = false"
    />
  </div>
</template>

<script setup>
import { deleteVenue, pageVenue } from '@/api/activity/venue.js';
import { $modal } from '@/plugin/modal.js';
import { useDict } from '@/utils/dict/index.js';

import AddOrEdit from './add-or-edit.vue';

const { proxy } = getCurrentInstance();
const { venue_type } = useDict('venue_type');

const loading = ref(true);
const showSearch = ref(true);
const selectedRows = ref([]);
const total = ref(0);
const list = ref([]);
const addOrEditVisible = ref(false);
const addOrEditTitle = ref('');
const addOrEditRef = ref();

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  name: null,
  venueType: null
});

const columns = ref([
  { label: '场地名称', prop: 'name', minWidth: 150 },
  { label: '场地类型', prop: 'venueTypeName', width: 120 },
  { label: '位置', prop: 'location', minWidth: 150 },
  { label: '最大容纳人数', prop: 'maxCapacity', width: 120 },
  { label: '联系人和联系方式', prop: 'contact', minWidth: 150 },
  { label: '需要审批', prop: 'requireApprovalName', width: 100 },
  { label: '排序号', prop: 'orderNum', width: 80 },
  { label: '创建时间', prop: 'createTime', width: 180 }
]);

function getPageRows(res) {
  return Array.isArray(res.data) ? res.data : res.data?.rows || [];
}

function getPageTotal(res) {
  return res.total ?? res.data?.total ?? 0;
}

function getList() {
  loading.value = true;
  pageVenue(queryParams)
    .then((res) => {
      list.value = getPageRows(res);
      total.value = getPageTotal(res);
    })
    .finally(() => {
      loading.value = false;
    });
}

function handleQuery() {
  queryParams.pageNum = 1;
  getList();
}

function resetQuery() {
  queryParams.pageNum = 1;
  getList();
}

function handleAdd() {
  addOrEditTitle.value = '新增场地';
  addOrEditVisible.value = true;
  nextTick(() => addOrEditRef.value?.init());
}

function handleEdit(row) {
  addOrEditTitle.value = '修改场地';
  addOrEditVisible.value = true;
  nextTick(() => addOrEditRef.value?.init(row.id));
}

function handleInfo(row) {
  proxy.$tab.openPage('场地详情', '/activity/venue-info', { id: row.id });
}

function handleDelete() {
  $modal
    .confirm('是否确认删除所选场地？')
    .then(() => {
      return deleteVenue(selectedRows.value.map((item) => item.id).join(','));
    })
    .then(() => {
      selectedRows.value = [];
      getList();
      $modal.msgSuccess('删除成功');
    });
}

getList();
</script>
