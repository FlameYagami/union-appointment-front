<template>
  <div class="app-container">
    <QueryForm v-show="showSearch" :form-model="queryParams" :reset-handler="resetQuery" @query-handler="handleQuery">
      <el-form-item label="场地" prop="venueId">
        <el-select v-model="queryParams.venueId" clearable placeholder="请选择场地" filterable>
          <el-option v-for="item in venueList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="预约状态" prop="status">
        <el-select v-model="queryParams.status" clearable placeholder="请选择状态">
          <el-option v-for="dict in appointment_status" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="预约日期" prop="appointmentDate">
        <el-date-picker
          v-model="queryParams.appointmentDate"
          value-format="YYYY-MM-DD"
          type="date"
          placeholder="请选择预约日期"
        />
      </el-form-item>
      <el-form-item label="预约人" prop="userName">
        <el-input v-model="queryParams.userName" clearable placeholder="请输入预约人姓名" @keyup.enter="handleQuery" />
      </el-form-item>
    </QueryForm>

    <div class="app-container__content">
      <TableToolbar v-model:columns="columns" v-model:show-search="showSearch" @queryTable="getList" />

      <CustomTable
        v-loading="loading"
        :columns="columns"
        :data="list"
        :query-params="queryParams"
        operate-col-width="240"
      >
        <template #statusName="{ row }">
          <el-tag :type="getStatusType(row.status)">{{ row.statusName }}</el-tag>
        </template>
        <template #operate-col="{ row }">
          <ct-table-operate-button
            v-hasPermi="['server:activity-appointment:info']"
            text="详情"
            icon="View"
            @click="handleInfo(row)"
          />
          <ct-table-operate-button
            v-if="row.status === 'pending'"
            v-hasPermi="['server:activity-appointment:approve']"
            text="通过"
            icon="Check"
            type="success"
            @click="handleApprove(row, 'approved')"
          />
          <ct-table-operate-button
            v-if="row.status === 'pending'"
            v-hasPermi="['server:activity-appointment:approve']"
            text="拒绝"
            icon="Close"
            type="danger"
            @click="handleApprove(row, 'rejected')"
          />
          <ct-table-operate-button
            v-if="row.status === 'approved'"
            v-hasPermi="['server:activity-appointment:cancel']"
            text="取消"
            icon="Close"
            type="warning"
            @click="handleCancel(row)"
          />
          <ct-table-operate-button
            v-if="row.status === 'completed' || row.status === 'cancelled'"
            v-hasPermi="['server:activity-appointment:violate']"
            text="违约"
            icon="WarnTriangleFilled"
            type="danger"
            @click="handleViolate(row)"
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

    <info-dialog
      v-if="infoVisible"
      ref="infoRef"
      :venue-list="venueList"
      :venue-type-list="venue_type"
      @close="infoVisible = false"
    />
  </div>
</template>

<script setup>
import {
  approveAppointment,
  cancelAppointment,
  markViolated,
  pageAppointment,
  pageVenue
} from '@/api/activity/venue.js';
import { useDict } from '@/utils/dict/index.js';

import InfoDialog from './info.vue';

const { proxy } = getCurrentInstance();
const { venue_type, appointment_status } = useDict('venue_type', 'appointment_status');

const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const list = ref([]);
const venueList = ref([]);
const infoVisible = ref(false);
const infoRef = ref();

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  venueId: null,
  status: null,
  appointmentDate: null,
  userName: null
});

const columns = ref([
  { label: '预约人', prop: 'userName', minWidth: 100 },
  { label: '场地', prop: 'venueName', minWidth: 120 },
  { label: '类型', prop: 'venueTypeName', width: 100 },
  { label: '预约日期', prop: 'appointmentDate', width: 120 },
  { label: '时间段', prop: 'timeSlot', width: 140 },
  { label: '预约人数', prop: 'personCount', width: 90 },
  { label: '联系电话', prop: 'phone', width: 130 },
  { label: '状态', prop: 'statusName', width: 100 }
]);

function getPageRows(res) {
  return Array.isArray(res.data) ? res.data : res.data?.rows || [];
}

function getPageTotal(res) {
  return res.total ?? res.data?.total ?? 0;
}

function getStatusType(status) {
  const map = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
    cancelled: 'info',
    completed: 'info',
    violated: 'danger'
  };
  return map[status] || '';
}

function getVenue(venueId) {
  return venueList.value.find((item) => String(item.id) === String(venueId));
}

function getVenueTypeName(venueType) {
  const dictList = Array.isArray(venue_type.value) ? venue_type.value : [];
  const dict = dictList.find((item) => String(item.value) === String(venueType));
  return dict?.label || venueType || '';
}

function fillVenueData(item) {
  const venue = getVenue(item.venueId);
  const venueType = item.venueType || venue?.venueType;
  return {
    ...item,
    venueName: item.venueName || venue?.name || '',
    venueType,
    venueTypeName: item.venueTypeName || getVenueTypeName(venueType)
  };
}

function getList() {
  loading.value = true;
  pageAppointment(queryParams)
    .then((res) => {
      list.value = getPageRows(res).map(fillVenueData);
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

function handleInfo(row) {
  infoVisible.value = true;
  nextTick(() => infoRef.value?.init(row.id));
}

function handleApprove(row, result) {
  proxy.$modal
    .confirm(`确认${result === 'approved' ? '通过' : '拒绝'}该预约？`)
    .then(() => {
      return approveAppointment({ id: row.id, result, approveRemark: '' });
    })
    .then(() => {
      proxy.$modal.msgSuccess('操作成功');
      getList();
    });
}

function handleCancel(row) {
  proxy.$modal
    .confirm('确认取消该预约？')
    .then(() => {
      return cancelAppointment(row.id);
    })
    .then(() => {
      proxy.$modal.msgSuccess('取消成功');
      getList();
    });
}

function handleViolate(row) {
  proxy.$modal
    .confirm('确认标记为违约？违约用户将被列入黑名单。')
    .then(() => {
      return markViolated(row.id);
    })
    .then(() => {
      proxy.$modal.msgSuccess('标记成功');
      getList();
    });
}

pageVenue({ pageNum: 1, pageSize: 1000 })
  .then((res) => {
    venueList.value = getPageRows(res);
  })
  .catch(() => {})
  .finally(() => getList());
</script>
