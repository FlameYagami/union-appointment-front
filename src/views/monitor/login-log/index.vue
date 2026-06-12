<template>
  <div class="app-container">
    <QueryForm v-show="showSearch" :form-model="queryParams" @query-handler="handleQuery">
      <el-form-item label="账号" prop="username">
        <el-input v-model.trim="queryParams.username" clearable placeholder="请输入账号" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="登录状态" prop="status">
        <el-select v-model="queryParams.status" clearable placeholder="登录状态" filterable>
          <el-option v-for="dict in operate_status" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="登录时间">
        <DateRangePicker
          v-model:end-time="queryParams.endTime"
          v-model:start-time="queryParams.startTime"
          :default-time="[$moment('2000-01-01 00:00:00').toDate(), $moment('2000-01-01 23:59:59').toDate()]"
        />
      </el-form-item>
    </QueryForm>

    <div class="app-container__content">
      <TableToolbar v-model:columns="columns" v-model:show-search="showSearch" @queryTable="getList" />

      <CustomTable v-loading="loading" :columns="columns" :data="dataList" hide-operate-col />

      <pagination
        v-show="total > 0"
        v-model:limit="queryParams.pageSize"
        v-model:page="queryParams.pageNum"
        :total="total"
        @pagination="getList"
      />
    </div>
  </div>
</template>

<script setup>
import { getCurrentInstance, ref } from 'vue';

import { apiGetSysLoginLogPage } from '@/api/monitor/login-log.js';
import { $moment } from '@/plugin/tool.js';
import { useDict } from '@/utils/dict/index.js';

defineOptions({ name: 'MonitorLoginLogPage' });

const { proxy } = getCurrentInstance();

const { operate_status } = useDict('operate_status');

const dataList = ref([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);

// 查询参数
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  username: undefined,
  status: undefined,
  startTime: undefined,
  endTime: undefined
});

const columns = ref([
  { label: '账号', prop: 'username', minWidth: 120 },
  { label: '地址', prop: 'loginIp', minWidth: 120 },
  { label: '操作系统', prop: 'os', minWidth: 160 },
  { label: '浏览器', prop: 'browser', minWidth: 120 },
  { label: '登录状态', prop: 'status', width: 80, dictOptions: operate_status, hideTooltip: true },
  { label: '描述', prop: 'resultMsg', minWidth: 120 },
  { label: '访问时间', prop: 'createTime', width: 180 }
]);

/** 查询登录日志列表 */
function getList() {
  loading.value = true;
  apiGetSysLoginLogPage(queryParams.value).then((response) => {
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

onActivated(() => {
  getList();
});
</script>
