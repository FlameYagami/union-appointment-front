<template>
  <div class="app-container">
    <QueryForm v-show="showSearch" :form-model="queryParams" @query-handler="handleQuery">
      <el-form-item label="部门名称" prop="deptName">
        <el-input
          v-model.trim="queryParams.deptName"
          placeholder="请输入部门名称"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <!--      <el-form-item label="部门编码" prop="deptCode">-->
      <!--        <el-input-->
      <!--          v-model.trim="queryParams.deptCode"-->
      <!--          placeholder="请输入部门编码"-->
      <!--          clearable-->
      <!--          @keyup.enter="handleQuery"-->
      <!--        />-->
      <!--      </el-form-item>-->
      <el-form-item label="状态" prop="dataStatus">
        <el-select v-model="queryParams.dataStatus" clearable placeholder="部门状态">
          <el-option v-for="dict in data_status" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
    </QueryForm>

    <div class="app-container__content">
      <TableToolbar v-model:show-search="showSearch" @queryTable="getList">
        <template #toolbar-start>
          <el-button v-hasPermi="['server:sys-dept:add']" icon="Plus" plain type="primary" @click="handleAdd">
            新增
          </el-button>
          <el-button icon="Sort" plain type="info" @click="toggleExpandAll">展开/折叠</el-button>
        </template>
      </TableToolbar>

      <custom-table
        v-if="refreshTable"
        v-loading="loading"
        :columns="columns"
        :data="dataList"
        :default-expand-all="isExpandAll"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
        hide-serial-number
        row-key="id"
      >
        <template #operate-col="{ row }">
          <ct-table-operate-button
            v-hasPermi="['server:sys-dept:add']"
            text="新增"
            icon="Plus"
            @click="handleAdd(row)"
          />
          <ct-table-operate-button
            v-hasPermi="['server:sys-dept:edit']"
            text="修改"
            icon="Edit"
            @click="handleUpdate(row)"
          />
          <ct-table-operate-button
            v-if="row.id !== '1000000000000000001'"
            v-hasPermi="['server:sys-dept:delete']"
            text="删除"
            icon="Delete"
            @click="handleDelete(row)"
          />
        </template>
      </custom-table>
    </div>

    <!-- 添加或修改部门对话框 -->
    <custom-dialog ref="customDialogRef" width="800">
      <el-form ref="formRef" :model="formModel" :rules="formRules" label-width="120">
        <form-card>
          <el-form-item v-if="!topDeptModifying" class="alone-row" label="上级部门" prop="parentId">
            <el-tree-select
              v-model="formModel.parentId"
              :data="deptOptions"
              :props="{ value: 'id', label: 'name', children: 'children', disabled: 'disabled' }"
              check-strictly
              filterable
              placeholder="选择上级部门"
              style="width: 100%"
              value-key="id"
            />
          </el-form-item>
          <el-form-item label="部门名称" prop="deptName">
            <el-input
              v-model="formModel.deptName"
              :maxlength="32"
              placeholder="请输入部门名称"
              show-word-limit
              clearable
            />
          </el-form-item>
          <el-form-item label="部门编码" prop="deptCode">
            <el-input
              v-model="formModel.deptCode"
              :maxlength="64"
              placeholder="请输入部门编码"
              show-word-limit
              clearable
            />
          </el-form-item>
          <el-form-item v-if="!topDeptModifying" label="显示排序" prop="deptOrder">
            <el-input-number v-model="formModel.deptOrder" :min="0" controls-position="right" />
          </el-form-item>

          <el-form-item v-if="!topDeptModifying" label="部门状态">
            <el-radio-group v-model="formModel.dataStatus">
              <el-radio v-for="dict in data_status" :key="dict.value" :label="dict.value">{{ dict.label }}</el-radio>
            </el-radio-group>
          </el-form-item>
        </form-card>
      </el-form>
    </custom-dialog>
  </div>
</template>

<script setup>
import { addDept, delDept, getDept, listDept, apiGetSysDeptTreeLabel, updateDept } from '@/api/system/dept.js';
import { $modal } from '@/plugin/modal.js';
import { useDict } from '@/utils/dict/index.js';

defineOptions({ name: 'SystemDeptPage' });

const { data_status } = useDict('data_status');

const dataList = ref([]);
const loading = ref(true);
const showSearch = ref(true);
const deptOptions = ref([]);
const isExpandAll = ref(true);
const refreshTable = ref(true);
const customDialogRef = ref(null);

const topDeptModifying = computed(() => formModel.value.id === '1000000000000000001');

const columns = ref([
  { label: '部门名称', prop: 'deptName', minWidth: 180, align: 'left' },
  { label: '部门编码', prop: 'deptCode', minWidth: 120 },
  { label: '排序', prop: 'deptOrder', minWidth: 120 },
  { label: '状态', prop: 'dataStatus', minWidth: 120, dictOptions: data_status },
  { label: '创建时间', prop: 'createTime', width: 180 }
]);
const formRef = ref(null);
const formModel = ref({});
const queryParams = ref({
  deptName: undefined,
  dataStatus: undefined,
  deptCode: undefined
});
const formRules = ref({
  parentId: [{ required: true, message: '上级部门不能为空', trigger: 'blur' }],
  deptName: [{ required: true, message: '部门名称不能为空', trigger: 'blur' }],
  deptOrder: [{ required: true, message: '显示排序不能为空', trigger: 'blur' }],
  email: [{ type: 'email', message: '请输入正确的邮箱地址', trigger: ['blur', 'change'] }],
  phone: [{ pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/, message: '请输入正确的手机号码', trigger: 'blur' }]
});

/** 查询部门列表 */
function getList() {
  loading.value = true;
  listDept(queryParams.value).then((response) => {
    dataList.value = response.data;
    loading.value = false;
  });
}

/** 取消按钮 */
function cancel() {
  open.value = false;
  reset();
}

/** 搜索按钮操作 */
function handleQuery() {
  getList();
}

/** 展开/折叠操作 */
function toggleExpandAll() {
  refreshTable.value = false;
  isExpandAll.value = !isExpandAll.value;
  nextTick(() => {
    refreshTable.value = true;
  });
}

/** 表单重置 */
function reset() {
  formModel.value = {
    id: undefined,
    parentId: undefined,
    deptName: undefined,
    deptCode: undefined,
    deptOrder: 100,
    dataStatus: '1'
  };
  formRef.value.resetFields();
}

/** 新增按钮操作 */
function handleAdd(row) {
  customDialogRef.value.dialogVisible({
    title: '添加部门',
    loadData: async () => {
      reset();
      if (row) {
        formModel.value.parentId = row.id;
      }
      await apiGetSysDeptTreeLabel().then((res) => {
        deptOptions.value = res.data;
      });
    },
    confirm: (done) => {
      formRef.value.validate((valid) => {
        if (valid) {
          addDept(formModel.value).then(() => {
            $modal.msgSuccess('新增成功');
            getList();
            done();
          });
        }
      });
    }
  });
}

/** 修改按钮操作 */
function handleUpdate(row) {
  customDialogRef.value.dialogVisible({
    title: '修改部门',
    loadData: async () => {
      reset();
      if (row) formModel.value.parentId = row.id;
      await apiGetSysDeptTreeLabel()
        .then((res) => {
          deptOptions.value = res.data;
          return getDept({ id: row.id });
        })
        .then((res) => {
          formModel.value = res.data;
        });
    },
    confirm: (done) => {
      formRef.value
        .validate()
        .then(() => {
          if (topDeptModifying.value) formModel.value.parentId = formModel.value.id;
          return updateDept(formModel.value);
        })
        .then(() => {
          $modal.msgSuccess('修改成功');
          getList();
          done();
        });
    }
  });
}

/** 删除按钮操作 */
function handleDelete(row) {
  $modal
    .confirm(`是否确认删除[${row.deptName}]部门?`)
    .then(() => delDept(row.id))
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
