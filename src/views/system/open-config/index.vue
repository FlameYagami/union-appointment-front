<template>
  <div class="app-container">
    <QueryForm v-show="showSearch" :form-model="queryParams" @query-handler="handleQuery">
      <el-form-item label="厂商名称" prop="companyName">
        <el-input
          v-model.trim="queryParams.companyName"
          clearable
          placeholder="请输入厂商名称"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="秘钥状态" prop="dataStatus">
        <el-select v-model="queryParams.dataStatus" clearable placeholder="秘钥状态">
          <el-option v-for="dict in data_status" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
    </QueryForm>

    <div class="app-container__content">
      <TableToolbar v-model:show-search="showSearch" @queryTable="getList">
        <template #toolbar-start>
          <el-button icon="Plus" plain type="primary" @click="handleAdd">新增</el-button>
          <el-button :disabled="!selectedRows.length" icon="Delete" plain type="danger" @click="handleDelete">
            删除
          </el-button>
        </template>
      </TableToolbar>

      <custom-table v-model:selected-rows="selectedRows" v-loading="loading" :data="dataList" :columns="columns">
        <template #dataStatus="{ row }">
          <easy-switch
            v-if="!isSystemUser(row.id) && hasPermi('server:sys-user:edit')"
            v-model="row.dataStatus"
            :active-tip="`是否启用[${row.companyName}]密钥`"
            :active-value="DATA_STATUS.ENABLE.code"
            :inactive-tip="`是否停用[${row.companyName}]密钥`"
            :inactive-value="DATA_STATUS.DEACTIVATED.code"
            :query-api="changeKeyStatus"
            :query-param="{ id: row.id, dataStatus: row.dataStatus }"
          />
        </template>
        <template #operate-col="{ row }">
          <ct-table-operate-button text="修改" icon="Edit" @click="handleUpdate(row)" />
          <ct-table-operate-button text="删除" icon="Delete" @click="handleDelete(row)" />
          <ct-table-operate-button text="重置密钥" icon="Refresh" @click="handleReset(row)" />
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

    <!-- 添加或修改对话框 -->
    <el-dialog v-model="open" :title="title" append-to-body width="760px">
      <el-form ref="formRef" :model="formModel" :rules="formRules" label-width="110px">
        <el-row>
          <el-col :span="24">
            <el-form-item label="对接厂商名称" prop="companyName">
              <el-input v-model.trim="formModel.companyName" placeholder="请输入对接厂商名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="归属地区" prop="deptId">
              <el-tree-select
                v-model="formModel.deptId"
                :data="deptOptions"
                :props="{ value: 'id', label: 'name', children: 'children', disabled: 'disabled' }"
                check-strictly
                filterable
                placeholder="请选择地区"
                style="width: 100%"
                value-key="id"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="角色" prop="roleId">
              <el-select v-model="formModel.roleId" placeholder="请选择" style="width: 100%" filterable>
                <el-option
                  v-for="item in roleOptions"
                  :key="item.id"
                  :disabled="item.disabled"
                  :label="item.name"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="秘钥状态" prop="dataStatus">
              <el-radio-group v-model="formModel.dataStatus">
                <el-radio v-for="item in data_status" :key="item.value" :label="item.label" :value="item.value" />
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="对接厂商描述" prop="companyDesc">
              <el-input v-model.trim="formModel.companyDesc" :rows="5" type="textarea" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {
  addOpenConfig,
  changeKeyStatus,
  delOpenConfig,
  getOpenConfig,
  listDeptTreeLabel,
  listOpenConfig,
  listOpenRoleLabel,
  resetKeyGenerate,
  updateOpenConfig
} from '@/api/system/open-config.js';
import { DATA_STATUS } from '@/meta/base.js';
import { hasPermi, isSystemUser } from '@/plugin/auth.js';
import { $modal } from '@/plugin/modal.js';
import { useDict } from '@/utils/dict/index.js';

defineOptions({ name: 'SystemOpenConfigPage' });
const { proxy } = getCurrentInstance();

const { data_status, notice_type, yes_or_no, notice_scope } = useDict(
  'data_status',
  'notice_type',
  'yes_or_no',
  'notice_scope'
);

const dataList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const title = ref('');
const deptOptions = ref([]);
const roleOptions = ref([]);
const formRef = ref(null);

const selectedRows = ref([]);

const columns = ref([
  { label: '对接厂商名称', prop: 'companyName', minWidth: 120 },
  { label: '认证Id', prop: 'openId', minWidth: 120 },
  { label: '秘钥', prop: 'aesKey', minWidth: 180 },
  { label: '初始化向量', prop: 'aesIv', minWidth: 180 },
  { label: '秘钥状态', prop: 'dataStatus', width: 80 },
  { label: '创建时间', prop: 'createTime', width: 180 }
]);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  companyName: undefined,
  createBy: undefined,
  dataStatus: undefined,
  creator: undefined
});
const formModel = ref({
  id: undefined,
  companyName: undefined,
  dataStatus: '1',
  companyDesc: undefined,
  deptId: undefined,
  roleId: undefined
});
const formRules = ref({
  companyName: [{ required: true, message: '对接厂商名称不能为空', trigger: 'blur' }],
  dataStatus: [{ required: true, message: '秘钥状态不能为空', trigger: 'change' }],
  deptId: [{ required: true, message: '地区不能为空', trigger: 'change' }],
  roleId: [{ required: true, message: '角色不能为空', trigger: 'change' }]
});

/** 查询公告列表 */
function getList() {
  loading.value = true;
  listOpenConfig(queryParams.value).then((response) => {
    dataList.value = response.data;
    total.value = response.total;
    loading.value = false;
  });
}

/** 取消按钮 */
function cancel() {
  open.value = false;
  reset();
}

/** 表单重置 */
function reset() {
  formModel.value = {
    id: undefined,
    companyName: undefined,
    dataStatus: '1',
    companyDesc: undefined,
    deptId: undefined,
    roleId: undefined
  };
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 新增按钮操作 */
function handleAdd() {
  reset();
  open.value = true;
  title.value = '新增第三方对接配置';
}

/**修改按钮操作 */
function handleUpdate(row) {
  reset();
  getOpenConfig({ id: row.id }).then((response) => {
    formModel.value = response.data;
    open.value = true;
    title.value = '修改第三方对接配置';
  });
}

/** 提交按钮 */
function submitForm() {
  unref(formRef)?.validate((valid) => {
    if (valid) {
      if (formModel.value.id !== undefined) {
        updateOpenConfig(formModel.value).then(() => {
          $modal.msgSuccess('修改成功');
          open.value = false;
          getList();
        });
      } else {
        addOpenConfig(formModel.value).then(() => {
          $modal.msgSuccess('新增成功');
          open.value = false;
          getList();
        });
      }
    }
  });
}

// 重置秘钥
function handleReset(row) {
  $modal
    .confirm('是否确认重置秘钥？')
    .then(() => resetKeyGenerate(row.id))
    .then(() => {
      getList();
      $modal.msgSuccess('重置成功');
    })
    .catch(() => {});
}

/** 删除按钮操作 */
function handleDelete(row) {
  const idList = row.id ? [row.id] : selectedRows.value.map((item) => item.id);
  $modal
    .confirm('是否确认删除所选的数据项？')
    .then(delOpenConfig(idList))
    .then(() => {
      getList();
      $modal.msgSuccess('删除成功');
    })
    .catch(() => {});
}

function getListDeptTreeLabel() {
  listDeptTreeLabel().then((response) => {
    deptOptions.value = response.data;
  });
}

function getListOpenRoleLabel() {
  listOpenRoleLabel().then((response) => {
    roleOptions.value = response.data;
  });
}

onActivated(() => {
  getListOpenRoleLabel();
  getListDeptTreeLabel();
  getList();
});
</script>
