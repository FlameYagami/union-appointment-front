<template>
  <div class="app-container">
    <QueryForm :form-model="queryParams" @query-handler="handleQuery">
      <el-form-item label="登录地址" prop="ipaddr">
        <el-input v-model.trim="queryParams.ipaddr" clearable placeholder="请输入登录地址" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="账号" prop="userName">
        <el-input v-model.trim="queryParams.userName" clearable placeholder="请输入账号" @keyup.enter="handleQuery" />
      </el-form-item>
    </QueryForm>

    <div class="app-container__content">
      <el-table
        v-loading="loading"
        :data="onlineList.slice((pageNum - 1) * pageSize, pageNum * pageSize)"
        style="width: 100%"
      >
        <el-table-column align="center" label="序号" type="index" width="60">
          <template #default="scope">
            <span>{{ (pageNum - 1) * pageSize + scope.$index + 1 }}</span>
          </template>
        </el-table-column>
        <el-table-column :show-overflow-tooltip="true" align="center" label="会话编号" prop="tokenId" />
        <el-table-column :show-overflow-tooltip="true" align="center" label="登录名称" prop="userName" />
        <el-table-column :show-overflow-tooltip="true" align="center" label="所属机构" prop="deptName" />
        <el-table-column :show-overflow-tooltip="true" align="center" label="主机" prop="ipaddr" />
        <el-table-column :show-overflow-tooltip="true" align="center" label="登录地点" prop="loginLocation" />
        <el-table-column :show-overflow-tooltip="true" align="center" label="操作系统" prop="os" />
        <el-table-column :show-overflow-tooltip="true" align="center" label="浏览器" prop="browser" />
        <el-table-column align="center" label="登录时间" prop="loginTime" width="180">
          <template #default="scope">
            <span>{{ scope.row.loginTime }}</span>
          </template>
        </el-table-column>
        <el-table-column align="center" class-name="operate-col" fixed="right" label="操作">
          <template #default="scope">
            <el-button
              v-hasPermi="['monitor:online:forceLogout']"
              icon="Delete"
              link
              type="primary"
              @click="handleForceLogout(scope.row)"
              >强退
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination v-show="total > 0" v-model:limit="pageSize" v-model:page="pageNum" :total="total" />
    </div>
  </div>
</template>

<script setup>
import { forceLogout, list as initData } from '@/api/monitor/online.js';
import { $modal } from '@/plugin/modal.js';

defineOptions({ name: 'MonitorOnlinePage' });

const onlineList = ref([]);
const loading = ref(true);
const total = ref(0);
const pageNum = ref(1);
const pageSize = ref(10);

const queryParams = ref({
  ipaddr: undefined,
  userName: undefined
});

/** 查询登录日志列表 */
function getList() {
  loading.value = true;
  initData(queryParams.value).then((response) => {
    onlineList.value = response.data;
    total.value = response.total;
    loading.value = false;
  });
}

/** 搜索按钮操作 */
function handleQuery() {
  pageNum.value = 1;
  getList();
}

/** 强退按钮操作 */
function handleForceLogout(row) {
  $modal
    .confirm('是否确认强退名称为"' + row.userName + '"的用户?')
    .then(function () {
      return forceLogout(row.tokenId);
    })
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
