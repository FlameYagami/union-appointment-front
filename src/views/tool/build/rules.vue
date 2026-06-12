<template>
  <div class="app-container">
    <QueryForm v-show="showSearch" :form-model="queryParams">
      <el-form-item label="表单类型" prop="formType">
        <el-select v-model="queryParams.formType" disabled placeholder="请选择表单类型" style="width: 240px">
          <el-option v-for="dict in dynamic_form_type" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="规则状态" prop="ruleStatus">
        <el-select v-model="queryParams.ruleStatus" clearable placeholder="请选择规则状态" style="width: 240px">
          <el-option v-for="dict in data_status" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>

      <el-form-item>
        <el-button icon="Search" type="primary" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </QueryForm>

    <TableToolbar v-model:show-search="showSearch" @queryTable="getList">
      <el-button icon="Plus" plain type="primary" @click="handleAdd">新增</el-button>
      <el-button icon="Close" plain type="warning" @click="handleClose">关闭</el-button>
    </TableToolbar>

    <el-divider content-position="left">评分规则</el-divider>
    <el-table v-loading="scoreLoading" :data="scoreList">
      <el-table-column align="center" label="排序" prop="ruleOrder" width="60" />
      <el-table-column :show-overflow-tooltip="true" align="center" label="规则名称" min-width="150" prop="ruleName" />
      <el-table-column align="center" label="规则类型" min-width="80" prop="ruleType">
        <template #default="scope">
          <dict-tag :options="rule_type" :value="scope.row.ruleType" />
        </template>
      </el-table-column>
      <el-table-column align="center" label="规则状态" min-width="100">
        <template #default="scope">
          <el-switch
            v-model="scope.row.ruleStatus"
            active-value="1"
            inactive-value="0"
            @change="handleStatusChange(scope.row)"
          />
        </template>
      </el-table-column>
      <el-table-column
        :show-overflow-tooltip="true"
        align="center"
        label="规则表达式"
        min-width="180"
        prop="ruleExpression"
      />
      <el-table-column :show-overflow-tooltip="true" align="center" label="规则描述" min-width="180" prop="ruleDesc" />
      <el-table-column align="center" label="结果类型" min-width="80" prop="resultType">
        <template #default="scope">
          <dict-tag :options="rule_result_type" :value="scope.row.resultType" />
        </template>
      </el-table-column>
      <el-table-column
        :show-overflow-tooltip="true"
        align="center"
        label="结果变量名"
        min-width="100"
        prop="resultProperty"
      />
      <el-table-column align="center" class-name="small-padding fixed-width" fixed="right" label="操作" width="210px">
        <template #default="scope">
          <el-button icon="CopyDocument" link type="primary" @click="handleCopy(scope.row)">复制</el-button>
          <el-button icon="Edit" link type="primary" @click="handleUpdate(scope.row)">修改</el-button>
          <el-button icon="Delete" link type="primary" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-divider content-position="left">结果规则</el-divider>
    <el-table v-loading="resultLoading" :data="resultList" style="margin-top: 1rem">
      <el-table-column align="center" label="排序" prop="ruleOrder" width="60" />
      <el-table-column :show-overflow-tooltip="true" align="center" label="规则名称" min-width="150" prop="ruleName" />
      <el-table-column align="center" label="规则类型" min-width="80" prop="ruleType">
        <template #default="scope">
          <dict-tag :options="rule_type" :value="scope.row.ruleType" />
        </template>
      </el-table-column>
      <el-table-column align="center" label="规则状态" min-width="100">
        <template #default="scope">
          <el-switch
            v-model="scope.row.ruleStatus"
            active-value="1"
            inactive-value="0"
            @change="handleStatusChange(scope.row)"
          />
        </template>
      </el-table-column>
      <el-table-column
        :show-overflow-tooltip="true"
        align="center"
        label="规则表达式"
        min-width="180"
        prop="ruleExpression"
      />
      <el-table-column :show-overflow-tooltip="true" align="center" label="规则描述" min-width="180" prop="ruleDesc" />
      <el-table-column align="center" label="结果类型" min-width="80" prop="resultType">
        <template #default="scope">
          <dict-tag :options="rule_result_type" :value="scope.row.resultType" />
        </template>
      </el-table-column>
      <el-table-column
        :show-overflow-tooltip="true"
        align="center"
        label="结果变量名"
        min-width="100"
        prop="resultProperty"
      />
      <el-table-column align="center" class-name="small-padding fixed-width" fixed="right" label="操作" width="210px">
        <template #default="scope">
          <el-button icon="CopyDocument" link type="primary" @click="handleCopy(scope.row)">复制</el-button>
          <el-button icon="Edit" link type="primary" @click="handleUpdate(scope.row)">修改</el-button>
          <el-button icon="Delete" link type="primary" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 添加或修改参数配置对话框 -->
    <el-dialog v-model="open" :close-on-click-modal="false" :title="title" append-to-body width="700px">
      <el-form ref="buildRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="规则名称" prop="ruleName">
          <el-input v-model="form.ruleName" maxlength="30" placeholder="请输入规则名称" show-word-limit />
        </el-form-item>
        <el-form-item label="规则类型" prop="ruleType">
          <el-select v-model="form.ruleType" clearable placeholder="请选择规则类型" style="width: 100%">
            <el-option v-for="dict in rule_type" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>

        <el-form-item label="规则表达式" prop="ruleExpression">
          <el-input
            v-model="form.ruleExpression"
            :rows="5"
            maxlength="500"
            placeholder="请输入规则表达式"
            show-word-limit
            type="textarea"
          />
        </el-form-item>
        <el-form-item label="规则描述" prop="ruleDesc">
          <el-input
            v-model="form.ruleDesc"
            :rows="5"
            maxlength="500"
            placeholder="请输入规则描述"
            show-word-limit
            type="textarea"
          />
        </el-form-item>
        <el-form-item label="结果类型" prop="resultType">
          <el-select v-model="form.resultType" clearable placeholder="请选择结果类型" style="width: 100%">
            <el-option v-for="dict in rule_result_type" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="结果变量名" prop="resultProperty">
          <el-input v-model="form.resultProperty" maxlength="30" placeholder="请输入结果变量名" show-word-limit />
        </el-form-item>
        <div style="display: flex">
          <el-form-item label="显示排序" prop="ruleOrder">
            <el-input-number v-model="form.ruleOrder" :min="0" controls-position="right" style="width: 180px" />
          </el-form-item>
          <el-form-item label="规则状态" prop="ruleStatus">
            <el-select v-model="form.ruleStatus" clearable placeholder="请选择规则状态" style="width: 240px">
              <el-option v-for="dict in data_status" :key="dict.value" :label="dict.label" :value="dict.value" />
            </el-select>
          </el-form-item>
        </div>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">取 消</el-button>
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {
  addFormRule,
  changeFormRuleStatus,
  delFormRule,
  getFormRuleById,
  getFormRuleList,
  updateFormRule
} from '@/api/tool/build.js';
import TableToolbar from '@/components/TableToolbar/index.vue';
import { $modal } from '@/plugin/modal.js';
import useTabsStore from '@/store/modules/tabs.js';
import { useDict } from '@/utils/dict/index.js';

defineOptions({ name: 'BuildRules' });

const { proxy } = getCurrentInstance();

const { delVisitedRoute } = useTabsStore();
const { data_status, dynamic_form_type, rule_type, rule_result_type } = useDict(
  'data_status',
  'dynamic_form_type',
  'rule_type',
  'rule_result_type'
);

const scoreList = ref([]);
const scoreLoading = ref(false);
const resultList = ref([]);
const resultLoading = ref(false);
const open = ref(false);
const showSearch = ref(true);
const ids = ref([]);
const dictCodes = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref('');
const dateRange = ref([]);
const previewOpen = ref(false);
const formData = ref({});
const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    formType: '',
    ruleName: undefined,
    dictCode: undefined,
    ruleStatus: undefined
  },
  rules: {
    ruleName: [
      {
        required: true,
        message: '规则名称不能为空',
        trigger: 'blur'
      }
    ],
    ruleExpression: [
      {
        required: true,
        message: '规则表达式不能为空',
        trigger: 'blur'
      }
    ],
    formType: [
      {
        required: true,
        message: '表单类型不能为空',
        trigger: 'change'
      }
    ],
    ruleOrder: [
      {
        required: true,
        message: '排序不能为空',
        trigger: 'blur'
      }
    ],
    ruleType: [
      {
        required: true,
        message: '规则类型不能为空',
        trigger: 'change'
      }
    ],
    resultType: [
      {
        required: true,
        message: '结果类型不能为空',
        trigger: 'change'
      }
    ],
    ruleStatus: [
      {
        required: true,
        message: '规则状态不能为空',
        trigger: 'change'
      }
    ]
  }
});

const { queryParams, form, rules } = toRefs(data);
const route = useRoute();
const formType = computed(() => {
  return route.query.formType;
});

/** 查询规则类型列表 */
function getList() {
  scoreLoading.value = true;
  queryParams.value.formType = formType.value;
  const parmas = JSON.parse(JSON.stringify(queryParams.value));
  parmas.ruleType = '1';
  getFormRuleList(parmas).then((response) => {
    scoreList.value = response.data;
    scoreLoading.value = false;
  });
  resultLoading.value = true;
  parmas.ruleType = '2';
  getFormRuleList(parmas).then((response) => {
    resultList.value = response.data;
    resultLoading.value = false;
  });
}

/** 取消按钮 */
function cancel() {
  open.value = false;
  reset();
}

function previewCancel() {
  previewOpen.value = false;
}

/** 规则重置 */
function reset() {
  form.value = {
    id: undefined,
    formJson: undefined,
    ruleOrder: '10',
    formType: formType.value,
    remark: undefined,
    ruleStatus: '1'
  };
  title.value = '';
  proxy.resetForm('buildRef');
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
function resetQuery() {
  dateRange.value = [];
  proxy.resetForm('queryRef');
  handleQuery();
}

/** 新增按钮操作 */
function handleAdd() {
  reset();
  open.value = true;
  title.value = '添加规则';
}

/** 多选框选中数据 */
function handleSelectionChange(selection) {
  ids.value = selection.map((item) => item.id);
  dictCodes.value = selection.map((item) => item.dictCode);
  single.value = selection.length !== 1;
  multiple.value = !selection.length;
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset();
  const id = row.id;
  getFormRuleById({ id: id }).then((response) => {
    form.value = response.data;
    open.value = true;
    title.value = '修改规则';
  });
}

/** 复制按钮操作 */
function handleCopy(row) {
  reset();
  const id = row.id;
  getFormRuleById({ id: id }).then((response) => {
    response.data.id = undefined;
    form.value = response.data;
    open.value = true;
    title.value = '新增规则';
  });
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs['buildRef'].validate((valid) => {
    if (valid) {
      if (form.value.id !== undefined) {
        updateFormRule(form.value).then((response) => {
          $modal.msgSuccess('修改成功');
          open.value = false;
          getList();
        });
      } else {
        addFormRule(form.value).then((response) => {
          $modal.msgSuccess('新增成功');
          open.value = false;
          getList();
        });
      }
    }
  });
}

/** 删除按钮操作 */
function handleDelete(row) {
  const id = [row.id];
  $modal
    .confirm('是否确认删除所选的数据项？')
    .then(function () {
      return delFormRule(id);
    })
    .then(() => {
      getList();
      $modal.msgSuccess('删除成功');
    })
    .catch(() => {});
}

/** 用户状态修改  */
function handleStatusChange(row) {
  const text = row.ruleStatus === '0' ? '停用' : '启用';
  $modal
    .confirm('确认要"' + text + '""' + row.ruleName + '"规则?')
    .then(function () {
      return changeFormRuleStatus(row.id, row.ruleStatus);
    })
    .then(() => {
      $modal.msgSuccess(text + '成功');
    })
    .catch(function () {
      row.ruleStatus = row.ruleStatus === '0' ? '1' : '0';
    });
}

/** 返回按钮操作 */
function handleClose() {
  delVisitedRoute({ to: '/tool/build-data' });
}

getList();
</script>
