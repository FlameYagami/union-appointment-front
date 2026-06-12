<template>
  <el-form ref="formRef" :model="formModel" :rules="formRules" class="register-status-query one-row" label-width="100">
    <el-form-item label="账号" prop="username">
      <el-input v-model.trim="formModel.username" clearable placeholder="请输入账号" />
    </el-form-item>
    <el-form-item label="身份证号" prop="idcard">
      <el-input v-model.trim="formModel.idcard" clearable placeholder="请输入身份证号" />
    </el-form-item>
    <el-form-item label="手机号" prop="telephone">
      <el-input v-model.trim="formModel.telephone" clearable placeholder="请输入手机号" />
    </el-form-item>
    <el-form-item v-if="registerStatusText" label="注册状态">
      <p class="register-status-text">{{ registerStatusText }}</p>
    </el-form-item>
  </el-form>
</template>

<script setup>
import { getSysUserRegisterRegisterStatus } from '@/api/register.js';
import { telephoneRegExp, verifyIDCard } from '@/utils/validate.js';

defineOptions({ name: 'RegisterStatusQuery' });
const registerStatusText = ref('');
const formRef = ref(null);
const formModel = ref({
  idcard: '',
  telephone: '',
  username: ''
});
const formRules = ref({
  username: [
    { required: true, trigger: 'blur', message: '请输入您的账号' },
    { min: 2, max: 20, message: '账号长度必须介于 2 和 20 之间', trigger: 'blur' }
  ],
  idcard: [
    { required: true, trigger: 'blur', message: '请再次输入您的身份证号码' },
    { validator: verifyIDCard, message: '请输入正确的证件号', trigger: 'blur' }
  ],
  telephone: [
    { required: true, message: '手机号码不能为空', trigger: 'blur' },
    { pattern: telephoneRegExp, message: '请输入正确的手机号码', trigger: 'blur' }
  ]
});

async function handleQuery() {
  try {
    await formRef.value.validate();
    const { data } = await getSysUserRegisterRegisterStatus(formModel.value);
    registerStatusText.value = data;
  } catch (err) {
    console.error(err);
  }
}

defineExpose({
  handleQuery
});
</script>

<style lang="scss" scoped>
.register-status-query {
  :deep(.el-form-item) {
    flex: none;
    height: auto !important;

    &.register-status-btn {
      .el-form-item__content {
        display: flex;
        justify-content: flex-end;
      }
    }
  }

  .register-status-text {
    color: red;
  }
}
</style>
