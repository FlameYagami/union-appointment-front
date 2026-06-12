<template>
  <div class="app-container">
    <QueryForm v-show="showSearch" :form-model="queryParams" @query-handler="handleQuery">
      <el-form-item label="配置名称" prop="configName">
        <el-input
          v-model.trim="queryParams.configName"
          placeholder="请输入配置名称"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="配置编码" prop="configKey">
        <el-input
          v-model.trim="queryParams.configKey"
          placeholder="请输入配置编码"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="创建时间">
        <DateRangePicker v-model:end-time="queryParams.endTime" v-model:start-time="queryParams.startTime" />
      </el-form-item>
    </QueryForm>

    <div class="app-container__content">
      <TableToolbar v-model:columns="columns" v-model:show-search="showSearch" @queryTable="getList">
        <template #toolbar-start>
          <el-button v-hasPermi="['server:sys-config:add']" icon="Plus" plain type="primary" @click="handleAdd"
            >新增
          </el-button>
          <el-button
            v-hasPermi="['server:sys-config:delete']"
            :disabled="selected.length === 0"
            icon="Delete"
            plain
            type="danger"
            @click="handleDelete"
            >删除
          </el-button>
          <el-button
            v-hasPermi="['server:sys-config:export']"
            icon="Download"
            plain
            type="warning"
            @click="handleExport"
            >导出
          </el-button>
          <el-button
            v-hasPermi="['server:sys-config:refresh-cache']"
            icon="Refresh"
            plain
            type="danger"
            @click="handleRefreshCache"
            >刷新缓存
          </el-button>
        </template>
      </TableToolbar>

      <CustomTable
        v-model:selected-rows="selected"
        v-loading="loading"
        :columns="columns"
        :data="dataList"
        operate-col-width="80"
      >
        <template #operate-col="{ row }">
          <ct-table-operate-button
            v-hasPermi="['server:sys-config:edit']"
            text="修改"
            icon="Edit"
            @click="handleUpdate(row)"
          />
          <ct-table-operate-button
            v-if="YES_OR_NO.NO.match(row.systemData)"
            v-hasPermi="['server:sys-config:delete']"
            text="删除"
            icon="Delete"
            @click="handleDelete(row)"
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

    <!-- 添加或修改配置配置对话框 -->
    <CustomDialog ref="customDialogRef">
      <ConfigDetail ref="configDetailRef" />
    </CustomDialog>
  </div>
</template>

<script setup>
import {
  addConfig,
  apiSysConfigExport,
  delConfig,
  listConfig,
  refreshCache,
  updateConfig
} from '@/api/system/config.js';
import { YES_OR_NO } from '@/meta/base.js';
import { $download } from '@/plugin/download.js';
import { $modal } from '@/plugin/modal.js';
import { useDict } from '@/utils/dict/index.js';
import ConfigDetail from '@/views/system/config/components/ConfigDetail.vue';

defineOptions({ name: 'SystemConfigPage' });

const { data_status } = useDict('data_status');

const dataList = ref([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const selected = ref([]);
const customDialogRef = ref(null);
const configDetailRef = ref(null);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  configName: undefined,
  configKey: undefined
});

const columns = ref([
  { label: '配置名称', prop: 'configName', minWidth: 120 },
  { label: '配置编码', prop: 'configKey', minWidth: 180 },
  { label: '配置值', prop: 'configValue', width: 80 },
  { label: '备注', prop: 'remark', minWidth: 180 },
  { label: '状态', prop: 'dataStatus', width: 80, dictOptions: data_status },
  { label: '创建时间', prop: 'createTime', width: 180 }
]);

/** 查询配置列表 */
function getList() {
  loading.value = true;
  listConfig(queryParams.value).then((response) => {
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
    title: '新增配置',
    confirm: (done) => {
      configDetailRef.value.validate().then((data) => {
        addConfig(data).then((res) => {
          $modal.msgSuccess('新增成功');
          getList();
          done();
        });
      });
    }
  });
}

/** 修改按钮操作 */
function handleUpdate(row) {
  customDialogRef.value.dialogVisible({
    title: '修改配置',
    loadData: () => configDetailRef.value.getDetail(row.id),
    confirm: (done) => {
      configDetailRef.value.validate().then((data) => {
        updateConfig(data).then((res) => {
          $modal.msgSuccess('修改成功');
          getList();
          done();
        });
      });
    }
  });
}

/** 删除按钮操作 */
function handleDelete(row) {
  const id = row.id ? [row.id] : selected.value.map((item) => item.id);
  $modal
    .confirm(`是否确认删除${row.configName}的数据项？`)
    .then(() => delConfig(id))
    .then(() => {
      getList();
      $modal.msgSuccess('删除成功');
    })
    .catch(() => {});
}

/** 导出按钮操作 */
function handleExport() {
  const filename = '配置管理';
  $modal
    .confirm(`是否确认导出[${filename}]表格?`)
    .then(() => {
      $download.file(apiSysConfigExport, { ...unref(queryParams) }, `${filename}_{DATETIME}.xlsx`);
    })
    .catch((err) => {
      console.error(err);
    });
}

/** 刷新缓存按钮操作 */
function handleRefreshCache() {
  refreshCache().then(() => {
    $modal.msgSuccess('刷新缓存成功');
  });
}

onActivated(() => {
  getList();
});
</script>
