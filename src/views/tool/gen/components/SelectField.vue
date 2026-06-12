<template>
  <CustomTable
    v-model:selected-rows="selected"
    v-loading="loading"
    :columns="columns"
    :data="dataList"
    :selection-handler="selectionHandler"
    hide-operate-col
    row-key="columnName"
  >
    <template #required="{ row }">
      <el-form-item v-if="row.checked">
        <el-switch v-model="row.required" active-value="1" inactive-value="0" />
      </el-form-item>
    </template>
    <template #formType="{ row }">
      <el-form-item v-if="row.checked">
        <el-select v-model="row.formType" clearable placeholder="请选择表单类型" filterable>
          <el-option v-for="item in formTypeOptions" :key="item.key" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
    </template>
  </CustomTable>
</template>

<script setup>
import { getGenCodeListColumn } from '@/api/tool/gen-code.js';
import { FORM_TYPE } from '@/meta/code-generation.js';
import { $modal } from '@/plugin/modal.js';
import { useDict } from '@/utils/dict/index.js';

defineOptions({ name: 'SelectField' });

const route = useRoute();

const { yes_or_no } = useDict('yes_or_no');

const formTypeOptions = computed(() => FORM_TYPE.list.map((item) => ({ label: item.intro, value: item.code })));

const selected = ref([]);
const loading = ref(false);
const dataList = ref([]);
const columns = ref([
  { label: '字段名', prop: 'columnName', width: 160 },
  { label: '字段描述', prop: 'columnComment', width: 240 },
  {
    label: '字段类型',
    prop: 'dataType',
    format: (row) => `${row.dataType}${row.strLength ? `(${row.strLength})` : ''}`
  },
  { label: '字典编码', prop: 'dictCode' },
  { label: '必填', prop: 'required', width: 120, dictOptions: yes_or_no },
  { label: '表单类型', prop: 'formType', width: 160, dictOptions: formTypeOptions }
]);

function getDetails() {
  getGenCodeListColumn({ tableName: route.query.name }).then((res) => {
    if (res.code === 1) {
      dataList.value = res.data.map((item) => {
        item.formType = formTypeOptions.value.find((f) => f.label === item.htmlType)?.value;
        item.required = '1';
        return item;
      });
    }
  });
}

function selectionHandler(selection) {
  const fields = selection.map((item) => item.columnName);
  dataList.value.map((item) => (item.checked = fields.includes(item.columnName)));
}

function submit() {
  return new Promise((resolve) => {
    if (!selected.value.length) {
      $modal.msgError('请勾选字段');
      return;
    }
    resolve(selected.value);
  });
}

onMounted(() => {
  getDetails();
});

defineExpose({
  submit
});
</script>

<style lang="scss" scoped>
:deep(.el-form-item__content) {
  justify-content: center !important;
}
</style>
