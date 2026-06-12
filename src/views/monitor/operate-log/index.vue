<template>
  <div class="app-container">
    <QueryForm v-show="showSearch" :form-model="queryParams" @query-handler="handleQuery">
      <el-form-item label="系统模块" prop="title">
        <el-input v-model.trim="queryParams.title" clearable placeholder="请输入" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="操作人员" prop="creator">
        <el-input v-model.trim="queryParams.creator" clearable placeholder="请输入" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="操作类型" prop="type">
        <el-select v-model="queryParams.type" clearable placeholder="请输入" filterable>
          <el-option v-for="dict in operate_type" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="操作状态" prop="status">
        <el-select v-model="queryParams.status" clearable placeholder="请输入">
          <el-option v-for="dict in operate_status" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="操作时间">
        <DateRangePicker
          v-model:end-time="queryParams.endTime"
          v-model:start-time="queryParams.startTime"
          :default-time="[$moment('2000-01-01 00:00:00').toDate(), $moment('2000-01-01 23:59:59').toDate()]"
        />
      </el-form-item>
    </QueryForm>

    <div class="app-container__content">
      <TableToolbar v-model:columns="columns" v-model:show-search="showSearch" @queryTable="getList" />

      <CustomTable v-loading="loading" :columns="columns" :data="dataList" operate-col-width="55">
        <template #operate-col="{ row }">
          <ct-table-operate-button
            v-hasPermi="['server:sys-operate-log:info']"
            text="详情"
            icon="View"
            @click="handleView(row)"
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

    <CustomDialog ref="customDialogRef">
      <el-form :model="formModel" label-suffix=": " label-width="100px">
        <FormCard>
          <el-form-item label="操作模块">{{ formModel.title }} / {{ typeFormat(formModel) }}</el-form-item>
          <el-form-item label="登录信息">{{ formModel.ip }}</el-form-item>
          <el-form-item label="请求地址">{{ formModel.requestUrl }}</el-form-item>
          <el-form-item label="请求方式">{{ formModel.requestMethod }}</el-form-item>
          <el-form-item label="操作方法">{{ formModel.type }}</el-form-item>
          <!--<el-form-item class="alone-row" label="请求参数">{{ formModel.param }}</el-form-item>-->
          <el-form-item class="alone-row" label="请求参数">
            <el-input v-model.trim="formModel.param" :autosize="{ minRows: 1, maxRows: 8 }" type="textarea" disabled />
          </el-form-item>
          <el-form-item class="alone-row" label="返回参数">{{ formModel.result }}</el-form-item>
          <el-form-item label="操作状态">
            <dict-tag :options="operate_status" :value="formModel.status" />
          </el-form-item>
          <el-form-item label="操作时间">{{ formModel.createTime }}</el-form-item>
        </FormCard>
      </el-form>
    </CustomDialog>
  </div>
</template>

<script setup>
import { apiGetSysOperateLogPage, apiGetSysOperateLog } from '@/api/monitor/operate-log.js';
import { $moment } from '@/plugin/tool.js';
import { getDictLabelByValue, useDict } from '@/utils/dict/index.js';
import { formatCreateBy } from '@/utils/index.js';

defineOptions({ name: 'MonitorOperateLogPage' });

const { operate_type, operate_status } = useDict('operate_type', 'operate_status');

const dataList = ref([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const title = ref('');
const customDialogRef = ref(null);

const columns = ref([
  { label: '系统模块', prop: 'title', minWidth: 120 },
  { label: '操作类型', prop: 'type', dictOptions: operate_type, width: 80 },
  {
    label: '操作人员',
    prop: 'operName',
    minWidth: 120,
    format: formatCreateBy
  },
  { label: '主机', prop: 'ip', minWidth: 120 },
  { label: '操作状态', prop: 'status', dictOptions: operate_status, width: 80 },
  { label: '操作日期', prop: 'createTime', width: 180 }
]);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  title: undefined,
  operName: undefined,
  type: undefined,
  status: undefined,
  creator: ''
});

const formModel = ref({});

/** 查询登录日志 */
function getList() {
  loading.value = true;
  apiGetSysOperateLogPage(queryParams.value).then((response) => {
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

/** 操作日志类型字典翻译 */
function typeFormat(row) {
  return getDictLabelByValue(operate_type, row.type);
}

/** 详细按钮操作 */
function handleView(row) {
  customDialogRef.value.dialogVisible({
    title: '操作日志详情',
    loadData: () =>
      apiGetSysOperateLog({ id: row.id }).then((res) => {
        formModel.value = res.data;
      }),
    hideConfirm: true
  });
}

onActivated(() => {
  getList();
});
</script>
