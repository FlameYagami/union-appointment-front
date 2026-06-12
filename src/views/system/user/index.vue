<template>
  <div class="app-container">
    <!--部门数据-->
    <div class="app-container__aside">
      <dept-tree
        v-model="queryParams.deptId"
        v-model:is-self-dept="queryParams.selfDept"
        @query-handler="handleQuery"
      />
      <!--<div class="head-container">-->
      <!--  <el-input-->
      <!--    v-model.trim="deptNames"-->
      <!--    clearable-->
      <!--    placeholder="请输入部门名称"-->
      <!--    prefix-icon="Search"-->
      <!--    style="margin-bottom: 10px"-->
      <!--  />-->
      <!--</div>-->
      <!--<div class="head-container">-->
      <!--  <el-tree-->
      <!--    ref="deptTreeRef"-->
      <!--    :data="deptOptions"-->
      <!--    :expand-on-click-node="false"-->
      <!--    :filter-node-method="filterNode"-->
      <!--    :props="{ label: 'name', children: 'children' }"-->
      <!--    default-expand-all-->
      <!--    highlight-current-->
      <!--    node-key="id"-->
      <!--    @node-click="handleNodeClick"-->
      <!--  />-->
      <!--</div>-->
    </div>

    <QueryForm v-show="showSearch" :form-model="queryParams" :onreset="resetQuery" @query-handler="handleQuery">
      <el-form-item label="账号" prop="username">
        <el-input v-model="queryParams.username" clearable placeholder="请输入账号" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="姓名" prop="nickname">
        <el-input v-model="queryParams.nickname" clearable placeholder="请输入姓名" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="用户类型" prop="userType">
        <el-select v-model="queryParams.userType" clearable placeholder="请选择用户类型">
          <el-option v-for="dict in user_type" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="手机号码" prop="telephone">
        <el-input v-model="queryParams.telephone" clearable placeholder="请输入手机号码" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="用户状态" prop="dataStatus">
        <el-select v-model="queryParams.dataStatus" clearable placeholder="用户状态">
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
          <el-button v-hasPermi="['server:sys-user:add']" icon="Plus" plain type="primary" @click="handleAdd"
            >新增
          </el-button>
          <el-button v-hasPermi="['server:sys-user:export']" icon="Download" plain type="warning" @click="handleExport"
            >导出
          </el-button>
          <ImportTable :import-api="sysUserImport" data-name="账号" @import-success="getList" />
        </template>
      </TableToolbar>

      <CustomTable
        v-loading="loading"
        :columns="columns"
        :data="userList"
        :query-params="queryParams"
        operate-col-width="180"
      >
        <template #dataStatus="{ row }">
          <easy-switch
            v-if="!isSystemUser(row.id) && hasPermi('server:sys-user:edit')"
            v-model="row.dataStatus"
            :active-tip="`是否启用[${row.username}]用户`"
            :active-value="DATA_STATUS.ENABLE.code"
            :inactive-tip="`是否停用[${row.username}]用户`"
            :inactive-value="DATA_STATUS.DEACTIVATED.code"
            :query-api="changeUserStatus"
            :query-param="{ id: row.id, dataStatus: row.dataStatus }"
          />
        </template>
        <template #operate-col="{ row }">
          <ct-table-operate-button
            v-if="!isSuperAdminUser(row.id) && (isSuperAdmin() || YES_OR_NO.NO.match(row.systemData))"
            v-hasPermi="['server:sys-user:edit']"
            text="修改"
            icon="Edit"
            @click="handleUpdate(row)"
          />
          <ct-table-operate-button
            v-if="!isSuperAdminUser(row.id) && (isSuperAdmin() || YES_OR_NO.NO.match(row.systemData))"
            v-hasPermi="['server:sys-user:edit']"
            text="修改用户信息"
            icon="line-edit-user-info"
            @click="handleEditUserInfo(row)"
          />
          <ct-table-operate-button
            v-if="!isSuperAdminUser(row.id)"
            v-hasPermi="['server:sys-user:password-reset']"
            text="重置密码"
            icon="Key"
            @click="handleResetPwd(row)"
          />
          <ct-table-operate-button
            v-if="
              !isSuperAdminUser(row.id) &&
              (isSuperAdmin() ||
                (YES_OR_NO.NO.match(row.systemData) && row.blacklistStatus === BLACK_LIST_STATUS.NON_BLACKLISTED.code))
            "
            text="移入黑名单"
            icon="move-black-list"
            @click="movedToBlacklist(row)"
          />
          <ct-table-operate-button
            v-if="!isSuperAdminUser(row.id)"
            v-hasPermi="['server:sys-user:unlock']"
            text="解锁"
            icon="Unlock"
            @click="handleUnlock(row)"
          />
          <ct-table-operate-button
            v-if="YES_OR_NO.NO.match(row.systemData)"
            v-hasPermi="['server:sys-user:delete']"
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
    <custom-dialog ref="customDialogRef">
      <template #default="{ param }">
        <user-info v-if="param.showUserInfo" ref="userInfoRef" hide-button />
        <user-details v-else ref="userDetailsRef" :dept-options="deptOptions" :detail-status="param.status" />
      </template>
    </custom-dialog>
  </div>
</template>

<script setup>
import { apiGetSysDeptTreeLabel } from '@/api/system/dept.js';
import {
  addUser,
  apiSysUserBlacklistChange,
  apiSysUserExport,
  changeUserStatus,
  delUser,
  getUserProfile,
  listUser,
  resetUserPassword,
  sysUserImport,
  unlockUser,
  updateUser
} from '@/api/system/user/user.js';
import { BLACK_LIST_STATUS, DATA_STATUS, YES_OR_NO } from '@/meta/base.js';
import { USER_ID, USER_TYPE } from '@/meta/system.js';
import { hasPermi, isMyself, isSuperAdmin, isSuperAdminUser, isSystemAdmin, isSystemUser } from '@/plugin/auth.js';
import { $download } from '@/plugin/download.js';
import { $modal } from '@/plugin/modal.js';
import useUserStore from '@/store/modules/user.js';
import { useDict } from '@/utils/dict/index.js';
import UserDetails from '@/views/system/user/components/UserDetails.vue';
import UserInfo from '@/views/system/user/components/UserInfo.vue';

defineOptions({ name: 'UserPage' });

const { data_status, user_type } = useDict('data_status', 'user_type');
const { username } = storeToRefs(useUserStore());

const customDialogRef = ref(null);
const userDetailsRef = ref(null);
const userInfoRef = ref(null);
const deptTreeRef = ref(null);
const userList = ref([]);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const deptNames = ref('');
const deptOptions = ref([]);

// 列显隐信息
const columns = ref([
  { label: '账号', prop: 'username', minWidth: 160, clickHandler: handleView },
  { label: '姓名', prop: 'nickname', minWidth: 120 },
  { label: '部门', prop: 'deptNames', minWidth: 120 },
  { label: '角色', prop: 'roleNames', minWidth: 120 },
  { label: '手机号', prop: 'telephone', minWidth: 120 },
  { label: '用户类型', prop: 'userType', minWidth: 120, dictOptions: user_type },
  { label: '状态', prop: 'dataStatus', minWidth: 100, dictOptions: data_status },
  { label: '创建时间', prop: 'createTime', minWidth: 180 }
]);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  username: undefined,
  telephone: undefined,
  dataStatus: undefined,
  userType: undefined,
  nickname: undefined,
  roleName: undefined,
  deptId: useUserStore().deptId,
  selfDept: false
});

/** 通过条件过滤节点  */
const filterNode = (value, data) => {
  if (!value) return true;
  return data.name.indexOf(value) !== -1;
};
/** 根据名称筛选部门树 */
watch(deptNames, (val) => {
  deptTreeRef.value.filter(val);
});

/** 查询部门下拉树结构 */
function getDeptTree() {
  apiGetSysDeptTreeLabel().then((response) => {
    deptOptions.value = response.data;
  });
}

/** 查询用户列表 */
function getList() {
  loading.value = true;
  listUser(queryParams.value).then((res) => {
    loading.value = false;
    userList.value = res.data;
    total.value = res.total;
  });
}

/** 节点单击事件 */
function handleNodeClick(data) {
  queryParams.value.deptId = data.id;
  handleQuery();
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
function resetQuery() {
  queryParams.value.deptId = undefined;
  deptTreeRef.value.setCurrentKey(null);
}

/** 删除按钮操作 */
function handleDelete(row) {
  $modal
    .confirm(`是否确认删除${row.username}用户?`)
    .then(function () {
      return delUser(row.id);
    })
    .then(() => {
      getList();
      $modal.msgSuccess('删除成功');
    })
    .catch(() => {});
}

/** 导出按钮操作 */
function handleExport() {
  const filename = '用户管理';
  $modal
    .confirm(`是否确认导出[${filename}]表格?`)
    .then(() => {
      $download.file(apiSysUserExport, { ...unref(queryParams) }, `${filename}_{DATETIME}.xlsx`);
    })
    .catch((err) => {
      console.error(err);
    });
}

/** 重置密码按钮操作 */
function handleResetPwd(row) {
  $modal
    .confirm(`是否确认为[${row.username}]账号重置密码?`)
    .then(() => resetUserPassword(row.id))
    .then((res) => {
      $modal.confirmSuccess({ message: '重置成功,新密码为' + res.data, showCancelButton: false });
      getList();
    })
    .catch(() => {});
}

/**
 * 移入黑名单
 */
function movedToBlacklist(row) {
  $modal
    .confirm(`确认要将[${row.username}]用户移入黑名单吗?`)
    .then(() =>
      apiSysUserBlacklistChange({
        id: row.id,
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

/** 解锁用户按钮操作 */
function handleUnlock(row) {
  unlockUser(row.username).then((_) => {
    $modal.msgSuccess('解锁成功');
  });
}

/** 新增按钮操作 */
function handleAdd() {
  customDialogRef.value.dialogVisible({
    title: '添加用户',
    param: { status: 'add' },
    confirm: (done) => {
      userDetailsRef.value
        .handleValidate()
        .then((data) => {
          return addUser(data);
        })
        .then(() => {
          $modal.msgSuccess('新增成功');
          getList();
          done();
        });
    }
  });
}

/** 修改按钮操作 */
function handleUpdate(row) {
  customDialogRef.value.dialogVisible({
    title: '修改用户',
    param: { status: 'edit' },
    loadData: () => userDetailsRef.value.getDetail(row.id),
    confirm: (done) => {
      userDetailsRef.value
        .handleValidate()
        .then((data) => {
          return updateUser(data);
        })
        .then(() => {
          $modal.msgSuccess('修改成功');
          getList();
          done();
        });
    }
  });
}

/**
 * 修改用户信息按钮操作
 */
function handleEditUserInfo(row) {
  customDialogRef.value.dialogVisible({
    title: '修改用户信息',
    param: { showUserInfo: true },
    loadData: async () => {
      const { data } = await getUserProfile(row.id);
      userInfoRef.value.echoData(data);
    },
    confirm: async (done) => {
      await userInfoRef.value.submit(false);
      getList();
      done();
    }
  });
}

/** 详情 */
function handleView({ row }) {
  customDialogRef.value.dialogVisible({
    title: '用户详情',
    param: { status: 'info' },
    hideConfirm: true,
    loadData: () => userDetailsRef.value.getDetail(row.id)
  });
}

onActivated(() => {
  getDeptTree();
  getList();
});
</script>
