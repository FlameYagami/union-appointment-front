<template>
  <div class="form-config">
    <div style="margin-bottom: 10px">
      <el-button icon="Plus" plain type="primary" @click="addFormField">添加表单字段</el-button>
      <el-button :disabled="!selected?.length" icon="Delete" plain type="danger" @click="deleteFormField"
        >删除表单字段
      </el-button>
    </div>
    <el-form ref="formRef" :model="formConfig.form">
      <CustomTable
        ref="tableRef"
        v-model:selected-rows="selected"
        :columns="columns"
        :data="formConfig.form"
        operate-col-width="80"
        class="form-error-table"
      >
        <template #required="{ row }">
          <el-form-item>
            <el-switch v-model="row.required" active-value="1" inactive-value="0" />
          </el-form-item>
        </template>
        <template #formType="{ row, $index }">
          <el-form-item :prop="`${$index}.formType`" :rules="formTypeRules(row.columnName)">
            <el-select v-model="row.formType" clearable placeholder="请选择" filterable>
              <el-option v-for="item in html_type" :key="item.key" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </template>
        <template #operate-col="{ row }">
          <ct-table-operate-button text="删除" icon="Delete" @click="deleteFormField(row)" />
        </template>
      </CustomTable>
    </el-form>

    <CustomDialog ref="customDialogRef" width="1000">
      <SelectCom ref="selectComRef" :get-columns="selectComColumns" :get-query="selectComQuery" hide-pagination />
    </CustomDialog>
  </div>
</template>

<script setup>
import { getGenCodeListColumn } from '@/api/tool/gen-code.js';
import { FORM_TYPE } from '@/meta/code-generation.js';
import { $modal } from '@/plugin/modal.js';
import { getDictValueByLabel, useDict } from '@/utils/dict/index.js';
import { toCamelCase } from '@/utils/index.js';
import { GenCodeError, InjectKeySwitchTab } from '@/views/tool/gen/components/generation-code.js';

defineOptions({ name: 'FormConfig' });
const props = defineProps({
  isForm: {
    type: true,
    default: false
  }
});

const switchTab = inject(InjectKeySwitchTab);
const route = useRoute();
const { yes_or_no, form_type } = useDict('yes_or_no', { FORM_TYPE });

const html_type = computed(() =>
  form_type.value.filter(
    (item) =>
      item.value !== FORM_TYPE.EDITOR.code &&
      item.value !== FORM_TYPE.FILE_UPLOAD.code &&
      item.value !== FORM_TYPE.IMAGE_UPLOAD.code
  )
);
const tableRef = ref(null);
const formRef = ref(null);
const selected = ref([]);
const customDialogRef = ref(null);
const selectComRef = ref(null);
const formConfig = ref({
  form: []
});
const columns = ref([
  { label: '字段名', prop: 'columnName', minWidth: 160 },
  { label: '字段描述', prop: 'columnComment', minWidth: 180 },
  {
    label: '字段类型',
    prop: 'dataType',
    format: (row) => `${row.dataType}${row.strLength ? `(${row.strLength})` : ''}`,
    minWidth: 120
  },
  { label: '字典编码', prop: 'dictCode', minWidth: 120 },
  { label: '必填', prop: 'required', minWidth: 80, dictOptions: yes_or_no },
  { label: '表单类型', prop: 'formType', minWidth: 160, dictOptions: html_type, hideTooltip: true }
]);

const formTypeRules = computed(() => {
  return (columnName) => {
    return [
      {
        required: true,
        message: '表单类型是必填的',
        trigger: ['blur', 'change']
      }
    ];
  };
});

/**
 * 处理添加字段
 */
function addFormField() {
  customDialogRef.value.dialogVisible({
    title: '添加表单字段',
    confirm: (done) => {
      let data = selectComRef.value.submit();
      data = formatData(data || []);
      if (data?.length > 0) formConfig.value.form.push(...data);
      done();
    }
  });
}

/**
 * 处理移除字段
 * @param row
 */
function deleteFormField(row) {
  let text = row?.columnName;
  let columnNames = [row?.columnName];
  if (Object.prototype.toString.call(row) !== '[object Object]') {
    columnNames = selected.value.map((item) => item.columnName);
    text = '选择的字段';
    $modal
      .confirm(`是否确认删除${text}字段吗`)
      .then(() => {
        formConfig.value.form = formConfig.value.form.filter((item) => !columnNames.includes(item.columnName));
      })
      .catch(() => {});
  } else {
    formConfig.value.form = formConfig.value.form.filter((item) => !columnNames.includes(item.columnName));
  }
}

/**
 * 处理表单生成
 */
function generation(genDir) {
  return handelFormConfig(genDir);
}

function handelFormConfig(genDir) {
  return new Promise((resolve, reject) => {
    if (props.isForm && !formConfig.value.form?.length) {
      switchTab('form');
      $modal.msgError('请选择表单字段');
      return reject('请选择表单字段');
    }

    formRef.value
      .validate()
      .then(() => {
        const dictCodes = [];
        const form = formConfig.value.form.map((item) => {
          if (item.dictCode) dictCodes.push(item.dictCode);
          const rules = [];
          if (item.required === '1') {
            rules.push({
              required: true,
              message: `${item.columnComment}是必填的`,
              trigger: 'blur'
            });
          }
          return {
            columnName: item.columnName,
            label: item.columnComment,
            field: toCamelCase(item.columnName),
            fieldDefaultValue: item.formType === FORM_TYPE.NUMBER.code ? 0 : '""',
            formType: FORM_TYPE.getIntroByCode(item.formType),
            length: item.strLength,
            dictCode: item.dictCode,
            rules: rules
          };
        });

        const result = {
          form,
          dictCodes,
          config: { dir: genDir }
        };

        resolve({ form: [result] });
      })
      .catch((err) => {
        console.error(err);
        if (props.isForm) {
          $modal.msgError(Object.values(err)?.[0]?.[0]?.message || '表单校验失败');
        }
        reject({
          code: GenCodeError.FORM_TYPE_EMPTY,
          msg: Object.values(err)?.[0]?.[0]?.message || '表单校验失败'
        });
      });
  });
}

function selectComQuery() {
  return getGenCodeListColumn({ tableName: route.query.name }).then((res) => {
    // 将已选择的字段过滤掉
    const cols = formConfig.value.form.map((c) => c.columnName);
    return { data: res.data.filter((item) => !cols.includes(item.columnName)) };
  });
}

function selectComColumns() {
  return [
    {
      label: '字段名',
      prop: 'columnName',
      width: 160
    },
    {
      label: '字段描述',
      prop: 'columnComment',
      width: 180
    },
    {
      label: '字段类型',
      prop: 'dataType',
      format: (row) => `${row.dataType}${row.strLength ? `(${row.strLength})` : ''}`
    },
    {
      label: '字典编码',
      prop: 'dictCode'
    },
    {
      label: '表单类型',
      prop: 'htmlType'
    }
  ];
}

function formatData(data) {
  return data.map((item) => {
    item.formType = getDictValueByLabel(html_type.value, item.htmlType);
    if (FORM_TYPE.SELECT.match(item.formType)) item.formType = FORM_TYPE.RADIO.code;
    // item.formType = html_type.value.find((f) => f.label === item.htmlType)?.value;
    item.required = '1';
    return item;
  });
}

onMounted(() => {
  selectComQuery().then((res) => {
    formConfig.value.form = formatData(res.data || []);
  });
});

defineExpose({
  generation,
  handelFormConfig
});
</script>

<style lang="scss" scoped>
:deep(.el-form-item__content) {
  justify-content: center !important;
}
</style>
