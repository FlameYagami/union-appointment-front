<template>
  <el-form
    ref="formRef"
    :model="formModel"
    :rules="formRules"
    label-width="80px"
    class="gen-config"
    @validate="formOnValidate"
  >
    <FormCard>
      <el-form-item label="生成模板" prop="template">
        <el-select
          v-model="formModel.template"
          clearable
          collapse-tags
          collapse-tags-tooltip
          multiple
          filterable
          placeholder="请选择模板"
        >
          <el-option v-for="item in templateOptions" :key="item.key" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item class="module-name" label="模块名称" prop="moduleName">
        <template v-if="!isEditing">
          <el-input v-model.trim="formModel.moduleName" clearable disabled placeholder="请输入模块名称" />
          <el-button :disabled="!moduleNameValidResult" type="warning" @click="moduleNameEdit">修改 </el-button>
          <!--<el-button type="primary" @click="synchronizationPath" :disabled="!moduleNameValidResult">取消</el-button>-->
        </template>
        <template v-else>
          <el-input v-model.trim="temporaryModuleName" clearable placeholder="请输入模块名称" />
          <el-button :disabled="!moduleNameValidResult" type="danger" @click="moduleNameCancel">取消 </el-button>
          <el-button :disabled="!moduleNameValidResult" type="success" @click="moduleNameConfirm">完成 </el-button>
        </template>
      </el-form-item>
      <template v-for="item in templateOptions">
        <el-form-item
          v-if="formModel.template.includes(item.value)"
          :label="`${item.label}路径`"
          :prop="`${item.value}Dir`"
        >
          <el-input v-model.trim="formModel[`${item.value}Dir`]" :placeholder="`请输入${item.label}路径`" clearable>
            <template #prepend>
              {{ item.dirPrefix }}
            </template>
            <template #append>
              {{ item.dirSuffix }}
            </template>
          </el-input>
        </el-form-item>
      </template>
    </FormCard>
  </el-form>
</template>

<script setup>
import { TEMPLATE_OPT } from '@/meta/code-generation.js';
import { $modal } from '@/plugin/modal.js';
import { toCamelCase } from '@/utils/index.js';

defineOptions({ name: 'GenConfig' });
const emit = defineEmits(['template-change', 'module-change']);
const formModel = defineModel('modelValue', {
  type: Object,
  required: true
});

const route = useRoute();

const templateOptions = [
  {
    label: TEMPLATE_OPT.PAGE.intro,
    value: TEMPLATE_OPT.PAGE.code,
    dirPrefix: 'src/views/',
    dirSuffix: '.vue'
  },
  {
    label: TEMPLATE_OPT.INFO.intro,
    value: TEMPLATE_OPT.INFO.code,
    dirPrefix: 'src/views/',
    dirSuffix: '.vue'
  },
  {
    label: TEMPLATE_OPT.API.intro,
    value: TEMPLATE_OPT.API.code,
    dirPrefix: 'src/api/',
    dirSuffix: '.js'
  },
  {
    label: TEMPLATE_OPT.FORM.intro,
    value: TEMPLATE_OPT.FORM.code,
    dirPrefix: 'src/views/',
    dirSuffix: '.vue'
  }
];

const formRef = ref(null);
const formRules = ref({
  template: [
    {
      required: true,
      message: '模版是必选的',
      trigger: ['blur', 'change']
    }
  ],
  moduleName: [
    {
      required: true,
      message: '模块名称是必填的',
      trigger: ['blur', 'change']
    },
    {
      pattern: /^[a-z]+[a-z-]+[a-z]+$/,
      message: '模块名称只能是小写字母或以“-”连接的小写字母',
      trigger: ['blur', 'change']
    }
  ],
  pageDir: [
    {
      required: true,
      message: '文件路径是必填的',
      trigger: 'blur'
    }
  ]
});
const temporaryModuleName = ref('');
const isEditing = ref(false);

watch(
  () => formModel.value.template,
  (newVal) => {
    emit('template-change', newVal);
  },
  { immediate: true }
);

function synchronizationPath(hideTip) {
  const newVal = formModel.value.moduleName;
  if (!newVal) {
    !hideTip && $modal.msgWarning('请输入模块名称!');
    return;
  }
  Object.assign(formModel.value, {
    pageDir: `${newVal}/index`,
    infoDir: `${newVal}/add`,
    formDir: `${newVal}/components/${toCamelCase(newVal, true)}Detail`,
    apiDir: `${newVal}/${newVal}`
  });
}

function moduleNameEdit() {
  isEditing.value = true;
  temporaryModuleName.value = formModel.value.moduleName;
}

function moduleNameCancel() {
  isEditing.value = false;
  temporaryModuleName.value = '';
}

function moduleNameConfirm() {
  if (!temporaryModuleName.value) {
    $modal.msgWarning('请输入模块名称');
    return;
  }
  if (!/^[a-z]+[a-z-]+[a-z]+$/.test(temporaryModuleName.value)) {
    $modal.msgWarning('模块名称只能是小写英文字母或以-连接的小写英文字母');
    return;
  }
  isEditing.value = false;
  formModel.value.moduleName = temporaryModuleName.value;
  synchronizationPath();
  emit('module-change', formModel.value.moduleName);
}

function moduleNameIsEditing() {
  return isEditing.value;
}

const moduleNameValidResult = ref(false);

function formOnValidate(prop, isValid, message) {
  if (prop === 'moduleName') {
    moduleNameValidResult.value = isValid;
  }
}

function validateForm() {
  return new Promise((resolve) => {
    formRef.value.validate((valid) => {
      if (valid) {
        const param = { ...formModel.value };
        templateOptions.forEach((item) => {
          const key = item.value + 'Dir';
          param[key] = item.dirPrefix + param[key] + item.dirSuffix;
        });
        resolve(param);
      }
    });
  });
}

onMounted(() => {
  TEMPLATE_OPT.list.forEach((item) => {
    formRules.value[`${item.code}Dir`] = [
      {
        required: true,
        message: `${item.intro}路径是必填的`,
        trigger: 'blur'
      }
    ];
  });
});

defineExpose({
  validateForm,
  synchronizationPath,
  moduleNameIsEditing
});
</script>

<style lang="scss" scoped>
:deep(.el-form-item) {
  .el-input {
    .el-input-group__prepend,
    .el-input-group__append {
      padding: 0 8px;
    }
  }

  &.module-name {
    .el-form-item__content {
      .el-input {
        flex: 1;
        width: auto;
        margin-right: 8px;
      }

      & > .el-button {
        // height: calc(100% - 2px);
      }
    }
  }
}
</style>
