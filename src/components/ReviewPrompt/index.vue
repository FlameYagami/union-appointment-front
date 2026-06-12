<template>
  <el-form
    ref="formRef"
    :model="formModel"
    :rules="formRules"
    :validate-on-rule-change="false"
    class="one-row review-form"
    label-position="top"
  >
    <el-form-item label="审核意见" prop="content">
      <el-input
        v-model.trim="formModel.content"
        :autosize="{ minRows: 3, maxRows: 6 }"
        :maxlength="maxLength"
        clearable
        placeholder="请输入审核意见"
        show-word-limit
        type="textarea"
      />
    </el-form-item>
  </el-form>
</template>

<script setup>
defineOptions({ name: 'ReviewPrompt' });
const props = defineProps({
  maxLength: {
    type: Number,
    default: 256
  },
  contentIsRequired: {
    type: Boolean,
    default: false
  }
});
const formRef = ref(null);
const formModel = ref({
  // 审核结果
  content: ''
});

const formRules = ref({
  content: [
    {
      required: props.contentIsRequired,
      message: '审核意见是必填的',
      trigger: 'change'
    }
  ]
});

/**
 * 设置表单校验规则
 * @param {Object} rules
 */
function setRule(rules = {}) {
  Object.assign(formModel.value, rules);
}

function switchReject() {
  formRules.value.content[0].required = true;
}

async function validate() {
  return formRef.value.validate().then(() => formModel.value);
}

defineExpose({
  validate,
  switchReject,
  setRule
});
</script>

<style lang="scss" scoped>
.review-form {
  :deep(.el-form-item) {
    margin-bottom: 0;

    .el-form-item__label {
      display: none;
    }

    &.is-error {
      margin-bottom: $base-gap-lg;
    }
  }
  // &.el-form--label-top {
  //   :deep(.el-form-item) {
  //     .el-form-item__label {
  //       height: min-content;
  //       line-height: 1;
  //       min-height: unset;
  //     }
  //   }
  // }
}
</style>
