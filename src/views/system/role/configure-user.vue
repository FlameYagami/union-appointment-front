<template>
  <div class="app-container">
    <p class="head-title">角色组分配用户 - {{ route.query.roleName }}</p>
    <QueryForm v-show="showSearch" :form-model="queryParams" @query-handler="handleQuery">
      <el-form-item label="账号" prop="username">
        <el-input v-model.trim="queryParams.username" clearable placeholder="请输入账号" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="姓名" prop="nickname">
        <el-input v-model.trim="queryParams.nickname" clearable placeholder="请输入姓名" @keyup.enter="handleQuery" />
      </el-form-item>
    </QueryForm>

    <div class="app-container__content">
      <TableToolbar v-model:show-search="showSearch" @queryTable="getList">
        <template #toolbar-start>
          <el-button v-hasPermi="['server:sys-group-user:add']" icon="Plus" plain type="primary" @click="handleAdd"
            >新增
          </el-button>
          <el-button icon="Close" plain type="info" @click="handleClose">关闭</el-button>
        </template>
      </TableToolbar>

      <custom-table v-loading="loading" :data="dataList" :columns="columns" operate-col-width="80">
        <template #operate-col="{ row }">
          <ct-table-operate-button
            v-hasPermi="['server:sys-group-user:delete']"
            text="删除"
            icon="Delete"
            @click="handleDelete(row)"
          />
        </template>
      </custom-table>

      <pagination
        v-show="total > 0"
        v-model:limit="queryParams.pageSize"
        v-model:page="queryParams.pageNum"
        :total="total"
        @pagination="getList"
      />
    </div>

    <custom-dialog ref="customDialogRef" width="1000">
      <SelectCom ref="selectComRef" :get-query="getQuery" :get-columns="() => columns" :get-params="getParams">
        <template #query-form="{ selectComQueryParams, selectComGetList }">
          <el-form-item label="账号" prop="username">
            <el-input
              v-model.trim="selectComQueryParams.username"
              clearable
              placeholder="账号"
              @keyup.enter="selectComGetList"
            />
          </el-form-item>
          <el-form-item label="姓名" prop="nickname">
            <el-input
              v-model.trim="selectComQueryParams.nickname"
              clearable
              placeholder="姓名"
              @keyup.enter="selectComGetList"
            />
          </el-form-item>
        </template>
      </SelectCom>
    </custom-dialog>
  </div>
</template>

<script setup>
import { addRoleUser, delRoleUser, listUser } from '@/api/system/role/role-and-user.js';
import { listRoleAndUser } from '@/api/system/role/role-and-user.js';
import { $modal } from '@/plugin/modal.js';
import useTabsStore from '@/store/modules/tabs.js';
import { useDict } from '@/utils/dict/index.js';

defineOptions({ name: 'SystemRoleConfigureUser' });

const { show_status, data_status } = useDict('show_status', 'data_status');
const { delVisitedRoute } = useTabsStore();
const route = useRoute();
const dataList = ref([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const customDialogRef = ref(null);
const selectComRef = ref(null);

const columns = ref([
  { label: '账号', prop: 'username', minWidth: 120 },
  { label: '姓名', prop: 'nickname', minWidth: 120 },
  { label: '地区', prop: 'deptNames', minWidth: 120 },
  { label: '手机号', prop: 'telephone', minWidth: 120 },
  { label: '状态', prop: 'dataStatus', minWidth: 80, dictOptions: data_status },
  { label: '创建时间', prop: 'createTime', minWidth: 180 }
]);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  nickname: '',
  username: ''
});

/** 查询用户组数据列表 */
function getList() {
  loading.value = true;
  listRoleAndUser(queryParams.value).then((res) => {
    dataList.value = res.data;
    total.value = res.total;
    loading.value = false;
  });
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 返回按钮操作 */
function handleClose() {
  delVisitedRoute({ to: { name: 'SystemRolePage' } });
}

/** 新增按钮操作 */
function handleAdd() {
  customDialogRef.value.dialogVisible({
    title: '添加角色用户',
    confirm: (done) => {
      const userIds = selectComRef.value.submit()?.map((item) => item.id) || [];
      if (userIds && userIds.length > 0) {
        addRoleUser({ roleId: route.query.id, userIds }).then(() => {
          $modal.msgSuccess('新增成功');
          getList();
          done();
        });
      } else {
        $modal.msgError('请勾选用户');
      }
    }
  });
}

/** 删除按钮操作 */
function handleDelete(row) {
  $modal
    .confirm('是否确认删除所选数据项？')
    .then(() => delRoleUser({ roleId: route.query.id, userId: row.id }))
    .then(() => {
      getList();
      $modal.msgSuccess('删除成功');
    })
    .catch(() => {});
}

function getQuery(param) {
  return listUser(param).then((res) => {
    return {
      data: res.data,
      total: res.total
    };
  });
}

function getParams() {
  return { roleId: queryParams.value.roleId, username: '', nickname: '' };
}

onActivated(() => {
  queryParams.value.roleId = route.query.id;
  getList();
});
</script>
