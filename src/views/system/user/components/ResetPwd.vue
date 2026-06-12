<template>
  <el-form ref="formRef" :model="formModel" :rules="rules" class="reset-pwd-form" label-width="80px">
    <el-form-item label="旧密码" prop="oldPassword">
      <el-input
        v-model.trim="formModel.oldPassword"
        clearable
        placeholder="请输入旧密码"
        show-password
        type="password"
      />
    </el-form-item>
    <el-form-item v-password-tip label="新密码" prop="newPassword">
      <el-input
        v-model.trim="formModel.newPassword"
        clearable
        placeholder="请输入新密码"
        show-password
        type="password"
      />
    </el-form-item>
    <el-form-item label="确认密码" prop="confirmPassword">
      <el-input
        v-model.trim="formModel.confirmPassword"
        clearable
        placeholder="请确认新密码"
        show-password
        type="password"
      />
    </el-form-item>
    <el-form-item v-if="!hideBtn">
      <el-button type="danger" @click="close">关闭</el-button>
      <el-button type="primary" @click="submit">保存</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup>
import { apiSysUserPasswordChange } from '@/api/system/user/user.js';
import { vPasswordTip } from '@/directive/passwordTip.js';
import { $modal } from '@/plugin/modal.js';
import useTabsStore from '@/store/modules/tabs.js';
import { checkPassword } from '@/utils/validate.js';

defineOptions({ name: 'ResetPwd' });

const props = defineProps({
  id: { type: String },
  hideBtn: { type: Boolean, default: false }
});

const { delVisitedRoute } = useTabsStore();

const formRef = ref(null);
const formModel = ref({
  oldPassword: undefined,
  newPassword: undefined,
  confirmPassword: undefined
});

const equalToPassword = (rule, value, callback) => {
  if (formModel.value.newPassword !== value) {
    callback(new Error('两次输入的密码不一致'));
  } else {
    callback();
  }
};

const rules = ref({
  oldPassword: [{ required: true, message: '旧密码不能为空', trigger: ['blur', 'change'] }],
  newPassword: [
    { required: true, message: '新密码不能为空', trigger: ['blur', 'change'] },
    { validator: checkPassword, trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '确认密码不能为空', trigger: ['blur', 'change'] },
    { validator: equalToPassword, trigger: ['blur', 'change'] }
  ]
});

/** 提交按钮 */
const submit = async (callback) => {
  await formRef.value.validate();
  const param = {
    id: props.id,
    oldPassword: formModel.value.oldPassword,
    newPassword: formModel.value.newPassword
  };
  await apiSysUserPasswordChange(param);
  $modal.msgSuccess('修改成功');
  formModel.value.oldPassword = undefined;
  formModel.value.newPassword = undefined;
  formModel.value.confirmPassword = undefined;
  await nextTick();
  await nextTick();
  formRef.value.clearValidate();
  if (callback instanceof Function) callback();
};

/** 关闭按钮 */
function close() {
  delVisitedRoute();
}

onMounted(() => {
  setTimeout(() => {
    formRef.value.clearValidate();
  });
});

defineExpose({
  submit
});
</script>

<style lang="scss" scoped></style>
