<template>
  <el-form ref="formRef" :model="formModel" :rules="formRules" label-width="100px" @submit.prevent>
    <el-form-item label="手机号" prop="telephone">
      <el-input v-model.trim="formModel.telephone" clearable placeholder="请输入手机号" />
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
    <el-form-item v-password-tip label="确认密码" prop="confirmPassword">
      <el-input
        v-model.trim="formModel.confirmPassword"
        clearable
        placeholder="请确认新密码"
        show-password
        type="password"
      />
    </el-form-item>
    <!--<sms-code ref="smsCodeRef" v-model.trim="formModel.code" :get-code-handler="getCodeHandler" />-->
  </el-form>
</template>

<script setup>
// import { apiSmsPasswordForget } from '@/api/system/sms.js';
import { vPasswordTip } from '@/directive/passwordTip.js';
import { checkPassword, telephoneRegExp } from '@/utils/validate.js';

defineOptions({ name: 'ForgotPassword' });

const equalToPassword = (rule, value, callback) => {
  if (formModel.value.newPassword !== value) {
    callback(new Error('两次输入的密码不一致'));
  } else {
    callback();
  }
};

const formRef = shallowRef(null);
const formModel = ref({
  telephone: '',
  newPassword: '',
  confirmPassword: '',
  code: ''
});
const formRules = ref({
  telephone: [{ required: true, pattern: telephoneRegExp, message: '请输入正确的手机号码', trigger: 'blur' }],
  newPassword: [
    { required: true, trigger: ['blur', 'change'], message: '请输入您的密码' },
    { validator: checkPassword, trigger: ['blur', 'change'] }
  ],
  confirmPassword: [
    { required: true, trigger: ['blur', 'change'], message: '请再次输入您的密码' },
    { validator: equalToPassword, trigger: ['blur', 'change'] }
  ],
  code: [{ required: true, trigger: ['blur', 'change'], message: '验证码不能为空' }]
});

const validate = async () => {
  await formRef.value.validate();
  return { newPassword: formModel.value.newPassword, code: formModel.value.code, telephone: formModel.value.telephone };
};

const getCodeHandler = async () => {
  await formRef.value.validateField('telephone');
  // await apiSmsPasswordForget({ type: '10', telephone: formModel.value.telephone });
};
defineExpose({ validate });
</script>

<style lang="scss" scoped>
.change-tip {
  color: red;
  margin-bottom: 10px;
}
</style>
