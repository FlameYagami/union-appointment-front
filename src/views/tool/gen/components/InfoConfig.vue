<template>
  <div class="info-config">
    <el-tabs v-model="activeTab" tab-position="left">
      <el-tab-pane key="1" label="详情表单" name="1">
        <FormConfig ref="formConfigRef" />
      </el-tab-pane>
      <el-tab-pane key="2" label="详情配置" name="2">
        <el-form ref="formRef" :model="formModel" :rules="formRule" label-width="100">
          <el-form-item label="详情模式">
            <el-radio-group v-model="formModel.infoMode">
              <el-radio border label="页面" value="1" />
              <el-radio border label="弹窗" value="2" />
            </el-radio-group>
          </el-form-item>
          <el-form-item label="详情状态">
            <el-checkbox-group v-model="formModel.infoStatus">
              <el-checkbox border label="新增" value="add" />
              <el-checkbox border label="修改" value="edit" />
              <el-checkbox border label="详情" value="info" />
            </el-checkbox-group>
          </el-form-item>
          <el-form-item label="详情表单名称" prop="comName">
            <el-input v-model.trim="formModel.comName" clearable placeholder="请输入详情表单名称" />
          </el-form-item>
        </el-form>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { $modal } from '@/plugin/modal.js';
import { toCamelCase } from '@/utils/index.js';
import FormConfig from '@/views/tool/gen/components/FormConfig.vue';
import { GenCodeError, InjectKeySwitchTab } from '@/views/tool/gen/components/generation-code.js';

defineOptions({ name: 'InfoConfig' });

const switchTab = inject(InjectKeySwitchTab);
const activeTab = ref('1');
const formConfigRef = ref(null);
const formRef = ref(null);
const formModel = ref({
  infoMode: '1',
  comName: 'form-detail',
  infoStatus: ['add', 'edit', 'info']
});
const formRule = ref({
  infoMode: [{ required: true, message: '详情模式是必选的', trigger: 'change' }]
  // comName: [{required: true, message: "详情表单组件名称是必填的", trigger: "blur"}]
});

function setComName(val) {
  formModel.value.comName = val;
}

function generation(genDir) {
  return new Promise((resolve, reject) => {
    const infoName = genDir.replace(/(.*\/)*([^.]+).*/gi, '$2');
    if (!formModel.value.comName) formModel.value.comName = infoName + '-details';
    const comName = formModel.value.comName;
    const comNameCamelCase = toCamelCase(comName);
    const comNameFirstCamelCase = toCamelCase(comName, true);
    const comImport = `import ${comNameFirstCamelCase} from "@/${genDir.match(/(?<=\/).*\//)[0]}components/${comNameFirstCamelCase}.vue"`;

    const dirTemp = `${genDir.match(/.*(?<=\/)/)[0]}components/${comNameFirstCamelCase}.vue`;

    formConfigRef.value
      .handelFormConfig(dirTemp)
      .then((res) => {
        const formConfig = res.form[0];
        if (!formConfig?.form?.length) {
          switchTab('info');
          activeTab.value = '1';
          $modal.msgError('请选择详情表单');
          return reject('请选择详情表单');
        }

        const data = formModel.value.infoStatus.map((item) => {
          // const fName = infoName + '-' + item;
          return {
            comName,
            comNameCamelCase,
            comNameFirstCamelCase,
            comImport,
            config: {
              infoMode: formModel.value.infoMode,
              dir: genDir.match(/.*(?<=\/)/)[0] + item + '.vue',
              isAdd: item === 'add',
              isEdit: item === 'edit',
              isInfo: item === 'info'
            }
          };
        });
        resolve({
          info: data,
          form: [formConfig]
        });
      })
      .catch((err) => {
        if (err.code === GenCodeError.FORM_TYPE_EMPTY) {
          switchTab('info');
          activeTab.value = '1';
          $modal.msgError('请选择详情表单的表单类型');
        }
      });
  });
}

defineExpose({
  generation,
  setComName
});
</script>

<style lang="scss" scoped></style>
