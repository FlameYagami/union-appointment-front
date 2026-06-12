<template>
  <div class="app-container">
    <QueryForm v-show="showSearch" :form-model="queryParams" @query-handler="handleQuery">
      <el-form-item label="账号" prop="username">
        <el-input v-model.trim="queryParams.username" clearable placeholder="请输入账号" @keyup.enter="handleQuery" />
      </el-form-item>
      <!--<el-form-item label="事件类型" prop="status">-->
      <!--  <el-select v-model="queryParams.exceptionType" clearable placeholder="事件类型" filterable>-->
      <!--    <el-option v-for="dict in exception_type" :key="dict.value" :label="dict.label" :value="dict.value" />-->
      <!--  </el-select>-->
      <!--</el-form-item>-->
      <el-form-item label="登录时间" prop="startTime">
        <el-form-item label-width="0" prop="endTime">
          <DateRangePicker
            v-model:end-time="queryParams.endTime"
            v-model:start-time="queryParams.startTime"
            :default-time="[$moment('2000-01-01 00:00:00').toDate(), $moment('2000-01-01 23:59:59').toDate()]"
          />
        </el-form-item>
      </el-form-item>
    </QueryForm>

    <div class="app-container__content">
      <TableToolbar v-model:columns="columns" v-model:show-search="showSearch" @queryTable="getList" />

      <CustomTable ref="tableRefs" v-loading="loading" :columns="columns" :data="dataList" :query-params="queryParams">
        <template #operate-col="{ row }">
          <ct-table-operate-button
            v-if="row.blacklistStatus === BLACK_LIST_STATUS.NON_BLACKLISTED.code && !isSystemUser(row.userId)"
            text="移入黑名单"
            icon="move-black-list"
            @click="movedToBlacklist(row)"
          />
        </template>
      </CustomTable>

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
import { getSysExceptionLogPage, sysExceptionLogBlacklistChange } from '@/api/monitor/exception-log.js';
import { BLACK_LIST_STATUS } from '@/meta/base.js';
import { isSystemUser } from '@/plugin/auth.js';
import { $modal } from '@/plugin/modal.js';
import { $moment } from '@/plugin/tool.js';
import { useDict } from '@/utils/dict/index.js';

defineOptions({ name: 'MonitorExceptionLogPage' });

const { exception_type } = useDict('exception_type');

const dataList = ref([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const tableRefs = ref(null);
// 查询参数
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  startTime: '',
  endTime: '',
  username: '',
  exceptionType: ''
});

// 列显隐信息
const columns = ref([
  { label: '账号', prop: 'username', minWidth: 180 },
  { label: 'IP地址', prop: 'ip', minWidth: 120 },
  { label: 'IP归属地', prop: 'location', minWidth: 100 },
  { label: '操作系统', prop: 'os', minWidth: 280 },
  { label: '浏览器', prop: 'browser', minWidth: 120 },
  { label: '事件类型', prop: 'exceptionType', dictOptions: exception_type, minWidth: 100 },
  { label: '登录时间', prop: 'createTime', minWidth: 180 }
]);

/** 查询登录日志列表 */
function getList() {
  loading.value = true;
  getSysExceptionLogPage(queryParams.value).then((response) => {
    dataList.value = response.data.map((item, index) => {
      item.id = index + 1;
      return item;
    });
    total.value = response.total;
    loading.value = false;
  });
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/**
 * 移入黑名单
 */
function movedToBlacklist(row) {
  $modal
    .confirm('确认要将"' + row.username + '"用户移入黑名单吗?')
    .then(() =>
      sysExceptionLogBlacklistChange({
        id: row.userId,
        blacklistStatus: BLACK_LIST_STATUS.BLACKLIST.code
      })
    )
    .then((response) => {
      if (response.code === 1) {
        getList();
        $modal.msgSuccess('移入黑名单成功');
      }
    })
    .catch((err) => {
      console.error(err);
    });
}

onActivated(() => {
  getList();
});
</script>
