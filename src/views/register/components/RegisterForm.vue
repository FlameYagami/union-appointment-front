<template>
  <el-form
    ref="registerRef"
    :model="formModel"
    :rules="registerRules"
    :disabled="disabled"
    class="register-form"
    label-width="100"
  >
    <template v-if="props.isReviewInfo">
      <el-form-item label="审核意见">
        <el-input
          v-model="formModel.remark"
          :rows="5"
          :maxlength="255"
          type="textarea"
          show-word-limit
          clearable
          disabled
        />
      </el-form-item>
      <ct-divider>注册信息</ct-divider>
    </template>
    <el-form-item label="用户类型" prop="userType">
      <el-select v-model="formModel.userType" clearable placeholder="用户类型">
        <el-option v-for="item in fil_user_type" :key="item.code" :label="item.label" :value="item.value" />
      </el-select>
    </el-form-item>
    <el-form-item label="账号" prop="username">
      <el-input
        v-model="formModel.username"
        :maxlength="32"
        placeholder="账号"
        auto-complete="off"
        show-word-limit
        clearable
      />
    </el-form-item>
    <el-form-item v-if="!disabled" label="密码" prop="password">
      <el-input
        v-model="formModel.password"
        placeholder="密码"
        type="password"
        auto-complete="off"
        clearable
        show-password
      />
    </el-form-item>
    <el-form-item v-if="!disabled" label="确认密码" prop="confirmPassword">
      <el-input
        v-model="formModel.confirmPassword"
        placeholder="确认密码"
        type="password"
        auto-complete="off"
        show-password
        clearable
      />
    </el-form-item>
    <el-form-item label="姓名" prop="nickname">
      <el-input
        v-model="formModel.nickname"
        :maxlength="32"
        placeholder="姓名"
        auto-complete="off"
        show-word-limit
        clearable
      />
    </el-form-item>
    <el-form-item label="手机号" prop="telephone">
      <el-input
        v-model="formModel.telephone"
        :maxlength="11"
        placeholder="手机号"
        auto-complete="off"
        show-word-limit
        clearable
      />
    </el-form-item>
    <el-form-item label="证件类型" prop="cardType">
      <el-select v-model="formModel.cardType" placeholder="请选择证件类型" clearable filterable>
        <el-option v-for="dict in card_type" :key="dict.value" :label="dict.label" :value="dict.value" />
      </el-select>
    </el-form-item>
    <el-form-item label="证件号" prop="cardNumber">
      <el-input
        v-model.trim="formModel.cardNumber"
        :maxlength="32"
        placeholder="请输入证件号"
        show-word-limit
        clearable
      />
    </el-form-item>
    <slot></slot>
  </el-form>
</template>

<script setup>
import { CARD_TYPE, USER_TYPE } from '@/meta/system.js';
import { $lodash } from '@/plugin/tool.js';
import { useDict } from '@/utils/dict/index.js';
import { telephoneRegExp, verifyIDCard } from '@/utils/validate.js';

defineOptions({ name: 'RegisterForm' });

const props = defineProps({
  disabled: {
    type: Boolean,
    default: false
  },
  isReviewInfo: {
    type: Boolean,
    default: false
  }
});

const { user_type, card_type } = useDict({ USER_TYPE, CARD_TYPE });
const fil_user_type = computed(() => user_type.value.filter((item) => item.value !== USER_TYPE.ADMIN.code));

const loading = ref(false);
const registerRef = ref(null);

const formModel = ref({
  // 用户类型
  userType: '',
  telephone: '',
  username: '',
  nickname: '',
  password: '',
  confirmPassword: '',
  cardType: '',
  cardNumber: '',
  remark: ''
});

const registerRules = {
  username: [
    { required: true, trigger: 'blur', message: '请输入您的账号' },
    { min: 2, max: 20, message: '账号长度必须介于 2 和 20 之间', trigger: 'blur' }
  ],
  password: [
    { required: true, trigger: 'blur', message: '请输入您的密码' },
    { min: 5, max: 20, message: '用户密码长度必须介于 5 和 20 之间', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, trigger: 'blur', message: '请再次输入您的密码' },
    { required: true, validator: equalToPassword, trigger: 'blur' }
  ],
  nickname: [{ required: true, trigger: 'blur', message: '请输入您的姓名' }],
  cardType: [{ required: true, message: '证件类型不能为空', trigger: 'change' }],
  cardNumber: [
    { required: true, message: '证件号不能为空', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (CARD_TYPE.ID_CARD.match(formModel.value.cardType)) {
          verifyIDCard(value) ? callback() : callback(new Error(rule.message));
        } else {
          callback();
        }
      },
      message: '请输入正确的证件号',
      trigger: 'blur'
    }
  ],
  userType: [{ required: true, trigger: 'blur', message: '请选择您的身份类型' }],
  telephone: [
    { required: true, message: '手机号码不能为空', trigger: 'blur' },
    { pattern: telephoneRegExp, message: '请输入正确的手机号码', trigger: 'blur' }
  ]
};

function equalToPassword(rule, value, callback) {
  if (formModel.value.password !== value) {
    callback(new Error('两次输入的密码不一致'));
  } else {
    callback();
  }
}

function submit() {
  return registerRef.value.validate().then(() => {
    loading.value = true;
    return $lodash.cloneDeep(formModel.value);
  });
}

function handleEcho(data) {
  formModel.value = data;
}

defineExpose({
  submit,
  handleEcho
});
</script>

<style lang="scss" scoped>
.register-form {
  // display: grid;
  // overflow: auto;
  // grid-template-columns: 1fr;

  //:deep(.el-input__inner) {
  //  height: 34px;
  //}
}
</style>
