<template>
  <el-form ref="formRef" :model="formModel" :rules="formRules" label-width="100px" @submit.prevent>
    <div class="change-tip">由于信息安全要求，您当前的密码存在安全风险，请您修改密码后使用。</div>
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
    <!--    <sms-code v-model="formModel.code" />-->
  </el-form>
</template>

<script setup>
import { vPasswordTip } from '@/directive/passwordTip.js';
import { checkPassword } from '@/utils/validate.js';

defineOptions({ name: 'PasswordChangeForm' });

const equalToPassword = (rule, value, callback) => {
  if (formModel.value.newPassword !== value) {
    callback(new Error('两次输入的密码不一致'));
  } else {
    callback();
  }
};

const formRef = shallowRef(null);
const formModel = ref({
  newPassword: '',
  confirmPassword: ''
  // code: ''
});
const formRules = ref({
  newPassword: [
    { required: true, trigger: ['blur', 'change'], message: '请输入您的密码' },
    { validator: checkPassword, trigger: ['blur', 'change'] }
  ],
  confirmPassword: [
    { required: true, trigger: ['blur', 'change'], message: '请再次输入您的密码' },
    { validator: equalToPassword, trigger: ['blur', 'change'] }
  ]
  // code: [{ required: true, trigger: ['blur', 'change'], message: '验证码不能为空' }]
});

const validate = async () => {
  await formRef.value.validate();
  return {
    newPassword: formModel.value.newPassword
    /*code: formModel.value.code*/
  };
};

defineExpose({ validate });
</script>

<style lang="scss" scoped>
.change-tip {
  color: red;
  margin-bottom: 10px;
}
</style>
