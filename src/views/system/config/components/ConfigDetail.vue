<template>
  <el-form ref="formRef" :model="formModel" :rules="formRules" :label-width="80">
    <form-card>
      <el-form-item label="配置名称" prop="configName">
        <el-input
          v-model.trim="formModel.configName"
          :maxlength="32"
          placeholder="请输入配置名称"
          show-word-limit
          clearable
        />
      </el-form-item>
      <el-form-item label="配置编码" prop="configKey">
        <el-input
          v-model.trim="formModel.configKey"
          :maxlength="32"
          :disabled="YES_OR_NO.YES.match(formModel.systemData)"
          placeholder="请输入配置编码"
          show-word-limit
          clearable
        />
      </el-form-item>
      <el-form-item label="配置值" prop="configValue" class="alone-row">
        <el-input
          v-model.trim="formModel.configValue"
          :autosize="{ minRows: 1, maxRows: 10 }"
          :maxlength="2000"
          placeholder="请输入配置值"
          type="textarea"
          show-word-limit
          clearable
        />
      </el-form-item>
      <el-form-item label="状态" prop="dataStatus">
        <el-radio-group v-model="formModel.dataStatus">
          <el-radio v-for="item in data_status" :key="item.value" :label="item.label" :value="item.value" />
        </el-radio-group>
      </el-form-item>
      <el-form-item class="alone-row" label="备注" prop="remark">
        <el-input
          v-model.trim="formModel.remark"
          :autosize="{ minRows: 2, maxRows: 5 }"
          :maxlength="255"
          placeholder="请输入备注"
          type="textarea"
          show-word-limit
          clearable
        />
      </el-form-item>
    </form-card>
  </el-form>
</template>

<script setup>
import { getConfig } from '@/api/system/config.js';
import { YES_OR_NO } from '@/meta/base.js';
import { useDict } from '@/utils/dict/index.js';

defineOptions({ name: 'ConfigDetail' });

const { data_status } = useDict('data_status');

const formModel = ref({
  configName: undefined,
  configKey: undefined,
  configValue: undefined,
  remark: undefined,
  dataStatus: '1',
  systemData: ''
});
const formRules = ref({
  configName: [
    {
      required: true,
      message: '配置名称不能为空',
      trigger: 'blur'
    }
  ],
  configKey: [
    {
      required: true,
      message: '配置编码不能为空',
      trigger: 'blur'
    }
  ],
  configValue: [
    {
      required: true,
      message: '配置值不能为空',
      trigger: 'blur'
    }
  ],
  dataStatus: [
    {
      required: true,
      message: '状态不能不能为空',
      trigger: 'change'
    }
  ]
});
const formRef = ref(null);

function getDetail(id) {
  return getConfig({ id }).then((res) => {
    formModel.value = res.data;
  });
}

function validate() {
  return formRef.value.validate().then(() => {
    return formModel.value;
  });
}

defineExpose({
  getDetail,
  validate
});
</script>

<style lang="scss" scoped></style>
