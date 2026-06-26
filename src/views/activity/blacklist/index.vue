<template>
  <div class="app-container">
    <QueryForm v-show="showSearch" :form-model="queryParams" :reset-handler="resetQuery" @query-handler="handleQuery">
      <el-form-item label="用户姓名" prop="userName">
        <el-input v-model="queryParams.userName" clearable placeholder="请输入用户姓名" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="封禁状态" prop="status">
        <el-select v-model="queryParams.status" clearable placeholder="请选择状态">
          <el-option label="封禁" value="1" />
          <el-option label="解封" value="0" />
        </el-select>
      </el-form-item>
    </QueryForm>

    <div class="app-container__content">
      <TableToolbar v-model:columns="columns" v-model:show-search="showSearch" @queryTable="getList">
        <template #toolbar-start>
          <el-button v-hasPermi="['server:activity-blacklist:add']" type="danger" plain icon="Plus" @click="handleAdd">
            手动添加
          </el-button>
        </template>
      </TableToolbar>

      <CustomTable
        v-loading="loading"
        :columns="columns"
        :data="list"
        :query-params="queryParams"
        operate-col-width="80"
      >
        <template #violateCount="{ row }">
          <el-tag type="danger">{{ row.violateCount }}</el-tag>
        </template>
        <template #statusName="{ row }">
          <el-tag :type="row.status === '1' ? 'danger' : 'success'">{{ row.statusName }}</el-tag>
        </template>
        <template #operate-col="{ row }">
          <ct-table-operate-button
            v-if="row.status === '1'"
            v-hasPermi="['server:activity-blacklist:unblock']"
            text="解除"
            icon="Unlock"
            type="success"
            @click="handleUnblock(row)"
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

    <add-dialog v-if="addVisible" ref="addRef" @refresh="getList" @close="addVisible = false" />
  </div>
</template>

<script setup>
import { pageBlacklist, unblockBlacklist } from '@/api/activity/venue.js';
import { $modal } from '@/plugin/modal.js';

import AddDialog from './add.vue';

const { proxy } = getCurrentInstance();

const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const list = ref([]);
const addVisible = ref(false);
const addRef = ref();

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  userName: null,
  status: null
});

const columns = ref([
  { label: '用户姓名', prop: 'userName', minWidth: 120 },
  { label: '违约次数', prop: 'violateCount', width: 100 },
  { label: '封禁状态', prop: 'statusName', width: 100 },
  { label: '封禁原因', prop: 'reason', minWidth: 180 },
  { label: '封禁截止时间', prop: 'expireTime', width: 180 },
  { label: '备注', prop: 'remark', minWidth: 160 },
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
  pageBlacklist(queryParams)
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
  addVisible.value = true;
  nextTick(() => addRef.value?.init());
}

function handleUnblock(row) {
  $modal
    .confirm(`确认解除 ${row.userName} 的封禁？`)
    .then(() => {
      return unblockBlacklist(row.id);
    })
    .then(() => {
      $modal.msgSuccess('解除成功');
      getList();
    });
}

getList();
</script>
