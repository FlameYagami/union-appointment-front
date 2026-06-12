<template>
  <div class="app-container">
    <QueryForm v-show="showSearch" :form-model="queryParams" @query-handler="handleQuery">
      <el-form-item label="角色名称" prop="roleName">
        <el-input
          v-model.trim="queryParams.roleName"
          clearable
          placeholder="请输入角色名称"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="角色编码" prop="roleCode">
        <el-input
          v-model.trim="queryParams.roleCode"
          clearable
          placeholder="请输入角色编码"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="状态" prop="dataStatus">
        <el-select v-model="queryParams.dataStatus" clearable placeholder="角色状态">
          <el-option v-for="dict in data_status" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="创建时间">
        <DateRangePicker v-model:end-time="queryParams.endTime" v-model:start-time="queryParams.startTime" />
      </el-form-item>
    </QueryForm>

    <div class="app-container__content">
      <TableToolbar v-model:columns="columns" v-model:show-search="showSearch" @queryTable="getList">
        <template #toolbar-start>
          <el-button v-hasPermi="['server:sys-role:add']" icon="Plus" plain type="primary" @click="handleAdd"
            >新增
          </el-button>
          <el-button
            v-hasPermi="['server:sys-role:refresh-cache']"
            icon="Refresh"
            plain
            type="danger"
            @click="handleRoleRefreshCache"
            >刷新缓存
          </el-button>
          <!--<el-button v-hasPermi="['server:sys-role:export']" icon="Download" plain type="warning" @click="handleExport"-->
          <!--&gt;导出-->
          <!--</el-button>-->
        </template>
      </TableToolbar>

      <!-- 表格数据 -->
      <CustomTable v-loading="loading" :columns="columns" :data="dataList" operate-col-width="90">
        <template #roleName="{ row }">
          <!--系统内置的角色不允许添加用户-->
          <div v-if="isSystemRole(row.roleCode)">
            <span>{{ row.roleName }}</span>
          </div>
        </template>
        <template #dataStatus="{ row }">
          <EasySwitch
            v-if="!isSystemRole(row.roleCode)"
            v-model="row.dataStatus"
            :active-tip="`是否启用[${row.roleName}]角色?`"
            :inactive-tip="`是否禁用[${row.roleName}]角色?`"
            :query-api="changeRoleStatus"
            :query-param="{ id: row.id, dataStatus: row.dataStatus }"
          />
        </template>
        <template #operate-col="{ row }">
          <ct-table-operate-button
            v-if="!isSuperAdmin(row.roleCode)"
            v-hasPermi="['server:sys-role:edit']"
            text="修改"
            icon="Edit"
            @click="handleUpdate(row)"
          />
          <ct-table-operate-button
            v-if="YES_OR_NO.NO.match(row.systemData) && !isSystemRole(row.roleCode)"
            v-hasPermi="['server:sys-role:delete']"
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

    <!-- 添加或修改角色配置对话框 -->
    <CustomDialog ref="roleDetailDialogRef">
      <RoleDetail ref="roleDetailRef" />
    </CustomDialog>
  </div>
</template>

<script setup>
import {
  addRole,
  apiSystemRoleExport,
  changeRoleStatus,
  delRole,
  listRole,
  updateRole
} from '@/api/system/role/role.js';
import { refreshRoleCache } from '@/api/system/role/role.js';
import { YES_OR_NO } from '@/meta/base.js';
import { isSuperAdmin, isSystemRole } from '@/plugin/auth.js';
import { $modal } from '@/plugin/modal.js';
import { useDict } from '@/utils/dict/index.js';
import RoleDetail from '@/views/system/role/components/RoleDetail.vue';

defineOptions({ name: 'RolePage' });

const router = useRouter();

const { data_status } = useDict('data_status');

const dataList = ref([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const roleDetailDialogRef = ref(null);
const roleDetailRef = ref(null);
const columns = ref([
  { label: '角色名称', prop: 'roleName', minWidth: 160, clickHandler: handleView },
  { label: '角色编码', prop: 'roleCode', minWidth: 160 },
  { label: '显示顺序', prop: 'roleOrder', width: 80 },
  { label: '角色等级', prop: 'roleLevel', width: 80 },
  { label: '状态', prop: 'dataStatus', width: 80, dictOptions: data_status },
  { label: '创建时间', prop: 'createTime', minWidth: 180 }
]);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  roleName: undefined,
  roleCode: undefined,
  dataStatus: undefined,
  startTime: undefined,
  endTime: undefined
});

/** 查询角色列表 */
function getList() {
  loading.value = true;
  listRole(queryParams.value).then((response) => {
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

function handleView({ row }) {
  router.push({ name: 'SystemRoleConfigureUser', query: { id: row.id, roleName: row.roleName } });
}

/** 删除按钮操作 */
function handleDelete(row) {
  $modal
    .confirm(`是否确认删除[${row.roleName}]角色?`)
    .then(function () {
      return delRole(row.id);
    })
    .then(() => {
      getList();
      $modal.msgSuccess('删除成功');
    })
    .catch(() => {});
}

/** 导出按钮操作 */
// function handleExport() {
// const filename = '角色管理';
// $modal
//   .confirm(`是否确认导出[${filename}]表格?`)
//   .then(() => {
//       $download.file(apiSystemRoleExport, {...queryParams.value}, `${filename}_{DATETIME}.xlsx`);
//   })
//   .catch((err) => {
//     console.error(err);
//   });
// }

/** 添加角色 */
function handleAdd() {
  roleDetailDialogRef.value.dialogVisible({
    title: '添加角色',
    loadData: () => {
      return roleDetailRef.value.getMenuTreeSelect();
    },
    confirm: (done) => {
      roleDetailRef.value.validate().then((data) => {
        addRole(data).then(() => {
          $modal.msgSuccess('新增成功');
          getList();
          done();
        });
      });
    }
  });
}

/** 修改角色 */
async function handleUpdate(row) {
  roleDetailDialogRef.value.dialogVisible({
    title: '添加角色',
    loadData: () => roleDetailRef.value.getDetail(row.id),
    confirm: (done) => {
      roleDetailRef.value.validate().then((data) => {
        updateRole(data).then(() => {
          $modal.msgSuccess('修改成功');
          getList();
          done();
        });
      });
    }
  });
}

/** 刷新缓存按钮操作 */
function handleRoleRefreshCache() {
  refreshRoleCache().then(() => {
    $modal.msgSuccess('刷新成功');
  });
}

onActivated(() => {
  getList();
});
</script>
