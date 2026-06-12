<template>
  <div class="app-container">
    <QueryForm v-show="showSearch" :form-model="queryParams" :onreset="resetQuery" @query-handler="handleQuery">
      <el-form-item label="表单名称" prop="formName">
        <el-input
          v-model.trim="queryParams.formName"
          class="queryParams"
          clearable
          placeholder="表单名称"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="表单类型" prop="formType">
        <el-select v-model="queryParams.formType" class="queryParams" clearable placeholder="表单类型">
          <el-option v-for="dict in dynamic_form_type" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="表单状态" prop="formStatus">
        <el-select v-model="queryParams.formStatus" class="queryParams" clearable placeholder="表单状态">
          <el-option v-for="dict in data_status" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <DateRangePicker v-model:end-time="queryParams.endTime" v-model:start-time="queryParams.startTime" />
        <!--<el-date-picker-->
        <!--    v-model="dateRange"-->
        <!--    value-format="YYYY-MM-DD"-->
        <!--    type="daterange"-->
        <!--    class="queryParams"-->
        <!--    range-separator="-"-->
        <!--    start-placeholder="开始日期"-->
        <!--    end-placeholder="结束日期"-->
        <!--&gt;</el-date-picker>-->
      </el-form-item>
    </QueryForm>
    <!--<el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-input
          v-model.trim="queryParams.formName"
          placeholder="表单名称"
          clearable
          class="queryParams"
          @keyup.enter="handleQuery"
      />
      <el-select v-model="queryParams.formType" placeholder="表单类型" clearable class="queryParams">
        <el-option v-for="dict in dynamic_form_type" :key="dict.value" :label="dict.label" :value="dict.value"/>
      </el-select>
      <el-select v-model="queryParams.formStatus" placeholder="表单状态" clearable class="queryParams">
        <el-option v-for="dict in data_status" :key="dict.value" :label="dict.label" :value="dict.value"/>
      </el-select>
      <el-date-picker
          v-model="dateRange"
          value-format="YYYY-MM-DD"
          type="daterange"
          class="queryParams"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
      ></el-date-picker>
      <el-button class="queryParams-btn" type="primary" icon="Search" @click="handleQuery">搜索</el-button>
      <el-button class="queryParams-btn" icon="Refresh" @click="resetQuery">重置</el-button>
    </el-form>-->

    <TableToolbar v-model:show-search="showSearch" @queryTable="getList">
      <template #toolbar-start>
        <el-button icon="Plus" plain type="primary" @click="handleAdd">新增</el-button>
        <el-button :disabled="single" icon="Edit" plain type="success" @click="handleUpdate">修改</el-button>
        <el-button :disabled="single" icon="Delete" plain type="danger" @click="handleDelete">删除</el-button>
      </template>
    </TableToolbar>

    <el-table v-loading="loading" :data="typeList" @selection-change="handleSelectionChange">
      <el-table-column align="center" type="selection" width="55" />
      <el-table-column label="序号" type="index" width="50" />
      <el-table-column :show-overflow-tooltip="true" align="center" label="表单名称" min-width="180" prop="formName" />
      <el-table-column align="center" label="表单类型" min-width="150" prop="formType">
        <template #default="scope">
          <dict-tag :options="dynamic_form_type" :value="scope.row.formType" />
        </template>
      </el-table-column>
      <el-table-column align="center" label="表单状态" width="100">
        <template #default="scope">
          <el-switch
            v-model="scope.row.formStatus"
            active-value="1"
            inactive-value="0"
            @change="handleStatusChange(scope.row)"
          />
        </template>
      </el-table-column>
      <el-table-column :show-overflow-tooltip="true" align="center" label="备注" min-width="150" prop="remark" />
      <el-table-column align="center" label="创建时间" prop="createTime" width="180" />
      <el-table-column align="center" class-name="small-padding fixed-width" fixed="right" label="操作" width="280px">
        <template #default="scope">
          <el-button icon="View" link type="primary" @click="handlePreview(scope.row)">预览</el-button>
          <el-button icon="Edit" link type="primary" @click="handleUpdate(scope.row)">修改</el-button>
          <el-button icon="Setting" link type="primary" @click="handleRules(scope.row)">规则</el-button>
          <el-button icon="Delete" link type="primary" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNum"
      :total="total"
      @pagination="getList"
    />

    <!-- 添加或修改参数配置对话框 -->
    <el-dialog v-model="open" :close-on-click-modal="false" :title="title" append-to-body width="700px">
      <el-form ref="buildRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="表单名称" prop="formName">
          <el-input v-model="form.formName" placeholder="请输入表单名称" />
        </el-form-item>
        <el-form-item label="表单类型" prop="formType">
          <el-select v-model="form.formType" clearable placeholder="请选择表单类型" style="width: 100%">
            <el-option v-for="dict in dynamic_form_type" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>

        <el-form-item label="表单JSON数据" prop="formJson">
          <el-input v-model="form.formJson" :rows="5" placeholder="请输入表单JSON数据" type="textarea" />
        </el-form-item>
        <p style="color: red; padding-left: 7.45rem">
          注意事项：表单JSON数据只能为json数据，否则会报错！报错后请刷新页面后重试
        </p>
        <el-form-item label="表单状态" prop="formStatus">
          <el-radio-group v-model="form.formStatus">
            <el-radio v-for="dict in data_status" :key="dict.value" :label="dict.value">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" placeholder="请输入内容" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">取 消</el-button>
          <el-button type="warning" @click="handlePreview('')">表单预览</el-button>
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="previewOpen" :close-on-click-modal="false" append-to-body title="表单预览" width="1100px">
      <v-form-render ref="vFormRef" :form-data="formData" :form-json="formJson" :option-data="optionData" />
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="previewCancel">关 闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {
  addDynamicForm,
  changeDynamicFormStatus,
  delDynamicForm,
  getDynamicForm,
  listDynamicForm,
  updateDynamicForm
} from '@/api/tool/build.js';
import DateRangePicker from '@/components/DateRangePicker/index.vue';
import TableToolbar from '@/components/TableToolbar/index.vue';
import { $modal } from '@/plugin/modal.js';
import { useDict } from '@/utils/dict/index.js';

defineOptions({ name: 'BuildData' });
const { proxy } = getCurrentInstance();

const { data_status, dynamic_form_type } = useDict('data_status', 'dynamic_form_type');

const typeList = ref([]);
const open = ref(false);
const loading = ref(false);
const showSearch = ref(true);
const ids = ref([]);
const dictCodes = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref('');
const dateRange = ref([]);
const previewOpen = ref(false);
const formData = reactive({});
const optionData = reactive({});
const vFormRef = ref(null);
const formJson = reactive({});

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    formType: '',
    formName: undefined,
    dictCode: undefined,
    formStatus: undefined
  },
  rules: {
    formName: [
      {
        required: true,
        message: '表单名称不能为空',
        trigger: 'blur'
      }
    ],
    formJson: [
      {
        required: true,
        message: '表单Json数据不能为空',
        trigger: 'blur'
      }
    ],
    formType: [
      {
        required: true,
        message: '表单类型不能为空',
        trigger: 'change'
      }
    ]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询表单类型列表 */
function getList() {
  loading.value = true;
  listDynamicForm(queryParams.value).then((response) => {
    typeList.value = response.data;
    total.value = response.total;
    loading.value = false;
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

/** 表单重置 */
function reset() {
  form.value = {
    id: undefined,
    formJson: undefined,
    formStatus: '1',
    remark: undefined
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
  queryParams.value.startTime = '';
  queryParams.value.endTime = '';
  // dateRange.value = [];
  // proxy.resetForm("queryRef");
  // handleQuery();
}

/** 新增按钮操作 */
function handleAdd() {
  reset();
  open.value = true;
  title.value = '添加表单';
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
  const id = row.id || ids.value[0];
  getDynamicForm({ id: id }).then((response) => {
    form.value = response.data;
    open.value = true;
    title.value = '修改表单';
  });
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs['buildRef'].validate((valid) => {
    if (valid) {
      if (form.value.id !== undefined) {
        updateDynamicForm(form.value).then((response) => {
          $modal.msgSuccess('修改成功');
          open.value = false;
          getList();
        });
      } else {
        addDynamicForm(form.value).then((response) => {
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
  const id = row.id;
  $modal
    .confirm('是否确认删除所选的数据项？')
    .then(function () {
      return delDynamicForm(id);
    })
    .then(() => {
      getList();
      $modal.msgSuccess('删除成功');
    })
    .catch(() => {});
}

// 添加规则按钮
function handleRules(row) {
  proxy.$router.push({
    path: '/tool/build-rules',
    query: {
      formType: row.formType
    }
  });
}

/** 用户状态修改  */
function handleStatusChange(row) {
  const text = row.formStatus === '0' ? '停用' : '启用';
  $modal
    .confirm('确认要"' + text + '""' + row.formName + '"表单?')
    .then(function () {
      return changeDynamicFormStatus(row.id, row.formStatus);
    })
    .then(() => {
      $modal.msgSuccess(text + '成功');
    })
    .catch(function () {
      row.formStatus = row.formStatus === '0' ? '1' : '0';
    });
}

// 查看预览按钮
function handlePreview(val) {
  if (!val) {
    proxy.$refs['buildRef'].validate((valid) => {
      if (valid) {
        previewOpen.value = true;
        nextTick(() => {
          vFormRef.value.setFormJson(form.value.formJson);
        });
      }
    });
  } else {
    getDynamicForm({ id: val.id }).then((res) => {
      previewOpen.value = true;
      nextTick(() => {
        vFormRef.value.setFormJson(res.data.formJson);
      });
    });
  }
}

getList();
</script>
