<template>
  <div class="app-container">
    <QueryForm v-show="showSearch" :form-model="queryParams" :reset-handler="resetQuery" @query-handler="handleQuery">
      <el-form-item label="场地" prop="venueId">
        <el-select v-model="queryParams.venueId" clearable placeholder="请选择场地" filterable>
          <el-option v-for="item in venueList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="预约日期" prop="scheduleDate">
        <el-date-picker
          v-model="queryParams.scheduleDate"
          value-format="YYYY-MM-DD"
          type="date"
          placeholder="请选择预约日期"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" clearable placeholder="请选择状态">
          <el-option label="关闭" value="0" />
          <el-option label="开放" value="1" />
        </el-select>
      </el-form-item>
    </QueryForm>

    <div class="app-container__content">
      <TableToolbar v-model:columns="columns" v-model:show-search="showSearch" @queryTable="getList">
        <template #toolbar-start>
          <el-button v-hasPermi="['server:activity-schedule:add']" type="primary" plain icon="Plus" @click="handleAdd">
            新增
          </el-button>
        </template>
      </TableToolbar>

      <CustomTable
        v-loading="loading"
        :columns="columns"
        :data="list"
        :query-params="queryParams"
        operate-col-width="120"
      >
        <template #timeSlot="{ row }"> {{ row.startTime }} - {{ row.endTime }} </template>
        <template #reserveCount="{ row }">
          <span :class="{ 'text-danger': row.remainCount <= 0 }">{{ row.bookedCount }} / {{ row.maxCount }}</span>
        </template>
        <template #remainCount="{ row }">
          <el-tag :type="row.remainCount <= 0 ? 'danger' : 'success'">{{ row.remainCount }}</el-tag>
        </template>
        <template #status="{ row }">
          <el-tag :type="row.status === '1' ? 'success' : 'info'">
            {{ row.statusName || (row.status === '1' ? '开放' : '关闭') }}
          </el-tag>
        </template>
        <template #operate-col="{ row }">
          <ct-table-operate-button
            v-hasPermi="['server:activity-schedule:edit']"
            text="修改"
            icon="Edit"
            @click="handleEdit(row)"
          />
          <ct-table-operate-button
            v-hasPermi="['server:activity-schedule:del']"
            text="删除"
            icon="Delete"
            type="danger"
            @click="handleDelete(row)"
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
      :venue-list="venueList"
      :title="addOrEditTitle"
      @refresh="getList"
      @close="addOrEditVisible = false"
    />
  </div>
</template>

<script setup>
import { deleteSchedule, pageSchedule, pageVenue } from '@/api/activity/venue.js';
import { $modal } from '@/plugin/modal.js';

import AddOrEdit from './add-or-edit.vue';

const { proxy } = getCurrentInstance();

const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const list = ref([]);
const venueList = ref([]);
const addOrEditVisible = ref(false);
const addOrEditTitle = ref('');
const addOrEditRef = ref();

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  venueId: null,
  scheduleDate: null,
  status: null
});

const columns = ref([
  { label: '场地名称', prop: 'venueName', minWidth: 150 },
  { label: '排期名称', prop: 'name', minWidth: 120 },
  { label: '预约日期', prop: 'scheduleDate', width: 120 },
  { label: '时间段', prop: 'timeSlot', width: 140 },
  { label: '已预约/最大人数', prop: 'reserveCount', width: 140 },
  { label: '剩余名额', prop: 'remainCount', width: 100 },
  { label: '状态', prop: 'status', width: 80 }
]);

function getPageRows(res) {
  return Array.isArray(res.data) ? res.data : res.data?.rows || [];
}

function getPageTotal(res) {
  return res.total ?? res.data?.total ?? 0;
}

function getVenueName(venueId) {
  const venue = venueList.value.find((item) => String(item.id) === String(venueId));
  return venue?.name || '';
}

function getList() {
  loading.value = true;
  pageSchedule(queryParams)
    .then((res) => {
      list.value = getPageRows(res).map((item) => ({
        ...item,
        venueName: item.venueName || getVenueName(item.venueId)
      }));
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
  addOrEditTitle.value = '新增排期';
  addOrEditVisible.value = true;
  nextTick(() => addOrEditRef.value?.init());
}

function handleEdit(row) {
  addOrEditTitle.value = '修改排期';
  addOrEditVisible.value = true;
  nextTick(() => addOrEditRef.value?.init(row.id));
}

function handleDelete(row) {
  $modal
    .confirm('确认删除该排期？')
    .then(() => deleteSchedule(row.id))
    .then(() => {
      getList();
      $modal.msgSuccess('删除成功');
    });
}

pageVenue({ pageNum: 1, pageSize: 1000 })
  .then((res) => {
    venueList.value = getPageRows(res);
  })
  .finally(() => getList());
</script>

<style scoped>
.text-danger {
  font-weight: bold;
  color: #f56c6c;
}
</style>
