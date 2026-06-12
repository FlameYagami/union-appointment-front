<template>
  <div class="app-container">
    <QueryForm v-show="showSearch" :form-model="queryParams" @query-handler="handleQuery">
      <el-form-item label="账号" prop="username">
        <el-input v-model.trim="queryParams.username" clearable placeholder="请输入账号" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="姓名" prop="nickname">
        <el-input v-model.trim="queryParams.nickname" clearable placeholder="请输入姓名" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="手机号" prop="telephone">
        <el-input
          v-model.trim="queryParams.telephone"
          clearable
          placeholder="请输入手机号"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
    </QueryForm>
    <div class="app-container__content">
      <TableToolbar v-model:columns="columns" v-model:show-search="showSearch" @queryTable="getList">
        <template #toolbar-start>
          <el-button
            v-hasPermi="['server:sys-blacklist:export']"
            icon="Download"
            plain
            type="warning"
            @click="handleExport"
            >导出
          </el-button>
        </template>
      </TableToolbar>

      <CustomTable
        v-loading="loading"
        :columns="columns"
        :data="dataList"
        :query-params="queryParams"
        operate-col-width="60"
      >
        <template #operate-col="{ row }">
          <ct-table-operate-button
            v-hasPermi="['server:sys-blacklist:edit']"
            text="恢复"
            icon="line-recover"
            @click="handleRecover(row)"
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
import { apiSysBlacklistExport, getSysBlacklistPage, sysBlacklistStatusChange } from '@/api/system/user/backlist.js';
import { BLACK_LIST_STATUS } from '@/meta/base.js';
import { $download } from '@/plugin/download.js';
import { $modal } from '@/plugin/modal.js';

defineOptions({ name: 'SystemUserBlacklist' });

const dataList = ref([]);
const loading = ref(false);
const showSearch = ref(true);
const total = ref(0);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  username: '',
  nickname: '',
  telephone: ''
});
const columns = ref([
  { label: '账号', prop: 'username' },
  { label: '姓名', prop: 'nickname' },
  { label: '手机号', prop: 'telephone' }
]);

/** 请求列表数据 **/
function getList() {
  loading.value = true;
  getSysBlacklistPage(queryParams.value).then((response) => {
    if (response.code === 1) {
      dataList.value = response.data;
      total.value = response.total;
      loading.value = false;
    }
  });
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 导出按钮操作 */
function handleExport() {
  const filename = '黑名单管理';
  $modal
    .confirm(`是否确认导出[${filename}]表格?`)
    .then(() => {
      $download.file(apiSysBlacklistExport, { ...queryParams.value }, `${filename}_{DATETIME}.xlsx`);
    })
    .catch((err) => {
      console.error(err);
    });
}

/**
 * 恢复
 */
function handleRecover(row) {
  $modal
    .confirm('确认要恢复吗?')
    .then(() => {
      return sysBlacklistStatusChange({
        id: row.id,
        blacklistStatus: BLACK_LIST_STATUS.NON_BLACKLISTED.code
      });
    })
    .then((res) => {
      if (res.code === 1) {
        getList();
        $modal.msgSuccess('恢复成功');
      }
    })
    .catch(() => {});
}

onActivated(() => {
  getList();
});
</script>

<style lang="scss" scoped></style>
