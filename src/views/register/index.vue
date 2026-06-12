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
      <el-form-item label="注册时间">
        <DateRangePicker v-model:end-time="queryParams.endTime" v-model:start-time="queryParams.startTime" />
      </el-form-item>
      <el-form-item label="审核状态" prop="reviewStatus">
        <el-select
          v-model="queryParams.reviewStatus"
          clearable
          placeholder="请选择审核状态"
          filterable
          @keyup.enter="handleQuery"
        >
          <el-option v-for="item in register_review_status" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
    </QueryForm>

    <div class="app-container__content">
      <TableToolbar v-model:columns="columns" v-model:show-search="showSearch" @queryTable="getList" />

      <CustomTable
        v-loading="loading"
        :columns="columns"
        :data="dataList"
        :query-params="queryParams"
        operate-col-width="60"
      >
        <template #operate-col="{ row, $index }">
          <ct-table-operate-button
            v-if="REGISTER_REVIEW_STATUS.TO_BE_REVIEWED.code === row.reviewStatus"
            v-hasPermi="['server:sys-register:review']"
            text="审核"
            icon="line-review"
            @click="handleReview(row)"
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
import { getSysUserRegisterPage } from '@/api/register.js';
import { REGISTER_REVIEW_STATUS } from '@/meta/base.js';
import { useDict } from '@/utils/dict/index.js';

defineOptions({ name: 'RegisterPage' });
const router = useRouter();

const { user_type, register_review_status } = useDict('user_type', 'register_review_status');

const dataList = ref([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10, // 姓名
  nickname: '', // 手机号
  telephone: '', // 账号
  username: '', // 账号
  reviewStatus: '', // 开始日期
  startTime: '', // 结束日期
  endTime: ''
});

const columns = ref([
  { label: '账号', prop: 'username', minWidth: 120, clickHandler: handleView },
  { label: '姓名', prop: 'nickname', minWidth: 120 },
  { label: '手机号', prop: 'telephone', minWidth: 120 },
  { label: '用户类型', prop: 'userType', minWidth: 120, dictOptions: user_type },
  { label: '注册时间', prop: 'createTime', minWidth: 180 },
  { label: '审核状态', prop: 'reviewStatus', dictOptions: register_review_status, minWidth: 80 },
  { label: '审核时间', prop: 'reviewTime', minWidth: 180 }
]);

/** 查询列表 */
function getList() {
  loading.value = true;
  getSysUserRegisterPage(queryParams.value).then((response) => {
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

/** 查看操作 **/
function handleView({ row }) {
  router.push({
    name: 'RegisterReview',
    query: { id: row.id }
  });
}

/** 查看操作 **/
function handleReview(row) {
  router.push({
    name: 'RegisterReview',
    query: { review: row.id }
  });
}

onActivated(() => {
  getList();
});
</script>

<style lang="scss" scoped></style>
