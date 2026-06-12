<template>
  <div class="page-config">
    <el-tabs v-model="activeTab" tab-position="left">
      <el-tab-pane key="1" label="请求表单" name="1">
        <FormConfig ref="formConfigRef" />
      </el-tab-pane>
      <el-tab-pane key="2" label="表格" name="2">
        <div>
          <div style="margin-bottom: 10px">
            <el-button icon="Plus" plain type="primary" @click="addTableColumn">添加列</el-button>
            <el-button :disabled="!selected?.length" icon="Delete" plain type="danger" @click="deleteTableColumn"
              >删除列
            </el-button>
          </div>
          <CustomTable
            ref="tableRef"
            v-model:selected-rows="selected"
            :columns="columns"
            :data="pageConfig.columns"
            operate-col-width="80"
            class="form-error-table"
          >
            <template #operate-col="{ row }">
              <ct-table-operate-button text="删除列" icon="Delete" @click="deleteTableColumn(row)" />
            </template>
          </CustomTable>
        </div>
      </el-tab-pane>
      <el-tab-pane key="3" label="表格配置" name="3">
        <el-form :model="pageConfig.config" label-width="120px">
          <el-form-item label="工具栏按钮">
            <el-checkbox-group v-model="pageConfig.config.toolbar">
              <el-checkbox v-for="item in toolbarList" :label="item.label" :value="item.value" border />
            </el-checkbox-group>
          </el-form-item>
          <el-form-item label="操作栏按钮">
            <el-checkbox-group v-model="pageConfig.config.operation">
              <el-checkbox v-for="item in operationList" :label="item.label" :value="item.value" border />
            </el-checkbox-group>
          </el-form-item>
          <el-form-item label="是否需要选择框">
            <el-radio-group v-model="pageConfig.config.selection">
              <el-radio :value="true" label="需要" border />
              <el-radio :value="false" label="不需要" border />
            </el-radio-group>
          </el-form-item>
          <el-form-item v-if="pageConfig.config.selection" label="是否多选">
            <el-radio-group v-model="pageConfig.config.multiple">
              <el-radio :value="true" label="多选" border />
              <el-radio :value="false" label="单选" border />
            </el-radio-group>
          </el-form-item>
          <el-form-item label="详情按钮字段">
            <el-select v-model="detailField" clearable placeholder="请选择详情按钮字段" filterable>
              <el-option v-for="item in detailFieldOptions" :key="item.key" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </el-form>
      </el-tab-pane>
    </el-tabs>

    <CustomDialog ref="customDialogRef" width="1000">
      <SelectCom ref="selectComRef" :get-columns="selectComColumns" :get-query="selectComQuery" hide-pagination />
    </CustomDialog>
  </div>
</template>

<script setup>
import { getGenCodeListColumn } from '@/api/tool/gen-code.js';
import { $modal } from '@/plugin/modal.js';
import { toCamelCase } from '@/utils/index.js';
import FormConfig from '@/views/tool/gen/components/FormConfig.vue';
import { GenCodeError, InjectKeySwitchTab } from '@/views/tool/gen/components/generation-code.js';

defineOptions({ name: 'PageConfig' });

const props = defineProps({
  moduleName: { type: String, required: true }
});
const route = useRoute();
const switchTab = inject(InjectKeySwitchTab);

const tableRef = ref(null);
const customDialogRef = ref(null);
const selectComRef = ref(null);
const formConfigRef = ref(null);
const selected = ref([]);
const activeTab = ref('1');
/* 详情按钮字段 */
const detailField = ref('');

const pageConfig = ref({
  queryForm: [],
  columns: [],
  config: {
    toolbar: ['add', 'delete', 'export'],
    operation: ['edit', 'delete'],
    selection: true,
    multiple: true /* 按钮的方法明名称 */,
    apiNameMap: {}
  }
});

const toolbarList = ref([
  { label: '新增', value: 'add' },
  { label: '删除', value: 'delete' },
  { label: '导出', value: 'export' }
]);
const operationList = ref([
  { label: '修改', value: 'edit' },
  { label: '删除', value: 'delete' }
]);
const columns = ref([
  { label: '字段名', prop: 'columnName', minWidth: 160 },
  { label: '字段描述', prop: 'columnComment', minWidth: 180 },
  {
    label: '字段类型',
    prop: 'dataType',
    format: (row) => `${row.dataType}${row.strLength ? `(${row.strLength})` : ''}`,
    minWidth: 120
  },
  { label: '字典编码', prop: 'dictCode', minWidth: 120 }
]);

const detailFieldOptions = computed(() => {
  return pageConfig.value.columns.map((item) => {
    return {
      label: `${item.columnName}(${item.columnComment})`,
      value: item.columnName
    };
  });
});

function addTableColumn() {
  customDialogRef.value.dialogVisible({
    title: '添加列',
    confirm: (done) => {
      const data = selectComRef.value.submit();
      if (data.length > 0) pageConfig.value.columns.push(...data);
      done();
    }
  });
}

function deleteTableColumn(row) {
  let text = row?.columnName;
  let columnNames = [row?.columnName];
  if (Object.prototype.toString.call(row) !== '[object Object]') {
    columnNames = selected.value.map((item) => item.columnName);
    text = '选择的字段';
    $modal
      .confirm(`是否确认删除${text}字段吗`)
      .then(() => {
        pageConfig.value.columns = pageConfig.value.columns.filter((item) => !columnNames.includes(item.columnName));
      })
      .catch(() => {});
  } else {
    pageConfig.value.columns = pageConfig.value.columns.filter((item) => !columnNames.includes(item.columnName));
  }
}

function generation(genDir) {
  return new Promise((resolve, reject) => {
    formConfigRef.value
      .handelFormConfig()
      .then((res) => {
        const formConfig = res.form[0];
        /* if (!formConfig?.form?.length) {
         switchTab('page');
         activeTab.value = '1';
         $modal.msgError('请选择表格请求表单');
         return reject('请选择表格请求表单');
         } */

        if (!pageConfig.value.columns.length) {
          switchTab('page');
          activeTab.value = '2';
          $modal.msgError('请选择表格列');
          return reject('请选择表格列');
        }

        const form = formConfig.form || [];
        const codes = formConfig.dictCodes || [];
        const dictCodes = [...codes];

        const page = {
          queryForm: form,
          columns: [],
          config: {
            apiNameMap: [],
            toolbar: [],
            operation: [],
            selection: pageConfig.value.config.selection,
            multiple: pageConfig.value.config.multiple,
            dir: genDir
          }
        };

        page.columns = pageConfig.value.columns.map((item) => {
          if (item.dcitCode) dictCodes.push(item.dictCode);
          return {
            isDetailField: item.columnName === detailField.value,
            field: toCamelCase(item.columnName),
            label: item.columnComment
          };
        });
        page.config.toolbar = pageConfig.value.config.toolbar.map((item) => ({
          type: item,
          permissions: [`server:${props.moduleName.replaceAll('_', '-')}:${item}`]
        }));
        page.config.operation = pageConfig.value.config.operation.map((item) => ({
          type: item,
          permissions: [`server:${props.moduleName.replaceAll('_', '-')}:${item}`]
        }));
        page.config.hasToolbarExportBtn = page.config.toolbar.some((item) => item.type === 'export');
        page.config.hasToolbarAddBtn = page.config.toolbar.some((item) => item.type === 'add');
        page.config.hasOperationAddBtn = page.config.operation.some((item) => item.type === 'add');
        page.config.hasToolbarEditBtn = page.config.toolbar.some((item) => item.type === 'edit');
        page.config.hasOperationEditBtn = page.config.operation.some((item) => item.type === 'edit');
        page.config.hasToolbarDeleteBtn = page.config.toolbar.some((item) => item.type === 'delete');
        page.config.hasOperationDeleteBtn = page.config.operation.some((item) => item.type === 'delete');

        resolve({ page: [{ dictCodes, ...page }] });
      })
      .catch((err) => {
        if (err.code === GenCodeError.FORM_TYPE_EMPTY) {
          switchTab('page');
          activeTab.value = '1';
          $modal.msgError('请选择表格请求表单的表单类型');
        }
      });
  });
}

function selectComQuery() {
  return getGenCodeListColumn({ tableName: route.query.name }).then((res) => {
    const cols = pageConfig.value.columns.map((c) => c.columnName);
    return { data: res.data.filter((item) => !cols.includes(item.columnName)) };
  });
}

function selectComColumns() {
  return [
    { label: '字段名', prop: 'columnName', width: 160 },
    { label: '字段描述', prop: 'columnComment', width: 180 },
    {
      label: '字段类型',
      prop: 'dataType',
      format: (row) => `${row.dataType}${row.strLength ? `(${row.strLength})` : ''}`
    },
    { label: '字典编码', prop: 'dictCode' }
  ];
}
onMounted(() => {
  selectComQuery().then((res) => {
    pageConfig.value.columns = res.data;
  });
});

defineExpose({
  generation
});
</script>
