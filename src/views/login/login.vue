<template>
  <div class="login-container">
    <el-form ref="formRef" :model="formModel" :rules="formRules" class="login-form">
      <div class="login-title">
        <p class="login-title__zh">{{ appTitle }}</p>
        <p class="login-title__en">WELCOME TO THE SYSTEM</p>
      </div>
      <el-form-item prop="username">
        <el-input
          v-model.trim="formModel.username"
          auto-complete="off"
          clearable
          placeholder="账号"
          size="large"
          type="text"
        />
      </el-form-item>
      <el-form-item prop="password">
        <el-input
          v-model.trim="formModel.password"
          auto-complete="off"
          clearable
          placeholder="密码"
          show-password
          size="large"
          type="password"
          @keyup.enter="onShow()"
        />
      </el-form-item>
      <Verify
        ref="verify"
        :captcha-type="captchaType"
        :img-size="{ width: '400px', height: '200px' }"
        mode="pop"
        @success="handleSuccess"
      />
      <div class="login-link">
        <el-checkbox v-model="formModel.rememberMe" @change="rememberMeChange">记住密码</el-checkbox>
        <el-link v-if="config.enableForgotPassword" underline="never" @click="handleForgotPassword">忘记密码</el-link>
        <p v-if="pubConfig.registerEnable !== '0'">
          <router-link :to="{ name: 'Register' }">立即注册</router-link>
          <span> / </span>
          <el-link underline="never" @click="registrationStatusQuery">注册状态查询</el-link>
        </p>
      </div>
      <el-form-item style="width: 100%">
        <el-button :loading="loading" class="submit" size="large" type="primary" @click.prevent="onShow">
          <span v-if="!loading">登 录</span>
          <span v-else>登 录 中...</span>
        </el-button>
      </el-form-item>
    </el-form>

    <custom-dialog ref="customDialogRef" width="500">
      <template #default="{ param }">
        <register-status-query v-if="param.showRegistrationStatus" ref="registerStatusQueryRef" />
        <forgot-password v-else-if="param.showForgotPassword" ref="forgotPasswordRef" />
      </template>
    </custom-dialog>
  </div>
</template>

<script setup>
import Cookies from 'js-cookie';

import { apiSysUserPasswordForget } from '@/api/system/user/user.js';
import Verify from '@/components/verifition/Verify.vue';
import config from '@/config/index.js';
import { $modal } from '@/plugin/modal.js';
import useSettingsStore from '@/store/modules/settings.js';
import useUserStore from '@/store/modules/user.js';
import { handleDecryptData, handleEncryptData } from '@/utils/network/crypto.js';
import ForgotPassword from '@/views/login/components/ForgotPassword.vue';
import RegisterStatusQuery from '@/views/register/components/RegisterStatusQuery.vue';

defineOptions({ name: 'Login' });

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();
const { getPubConfig, login } = userStore;
const settingStore = useSettingsStore();
const { getTitle: appTitle } = storeToRefs(settingStore);
const verify = ref(null);
const captchaType = ref('');
const customDialogRef = ref(null);
const registerStatusQueryRef = ref(null);
const forgotPasswordRef = ref(null);
const pubConfig = ref({
  registerEnable: '0',
  cryptoKey: '',
  captchaEnable: '1'
});
const formRef = ref(null);

const formModel = ref({
  username: '',
  password: '',
  rememberMe: false,
  captcha: ''
});
const formRules = {
  username: [{ required: true, trigger: 'blur', message: '请输入您的账号' }],
  password: [{ required: true, trigger: 'blur', message: '请输入您的密码' }]
};

const loading = ref(false);

const onShow = () => {
  formRef.value.validate((valid) => {
    if (valid) {
      // 只要captchaEnable不为0, 就开启行为验证码弹窗
      if (pubConfig.value.captchaEnable !== '0') {
        captchaType.value = 'blockPuzzle';
        verify.value.show();
      } else {
        handleSuccess();
      }
    }
  });
};

const handleSuccess = (res) => {
  if (res) {
    formModel.value.captcha = res.captchaVerification;
  }
  formModel.value.cryptoKey = pubConfig.value.cryptoKey;
  handleLogin();
};

const handleLogin = async () => {
  await formRef.value.validate();
  loading.value = true;
  try {
    await login(formModel.value);
    await handleRememberPassword();
    await router.push({ path: '/', query: route.query });
  } catch (error) {
    if (error.code === 10012) {
      await init();
    }
  }

  loading.value = false;
};

const handleRememberPassword = () => {
  // 勾选了需要记住密码设置在 cookie 中设置记住账号和密码
  if (formModel.value.rememberMe) {
    Cookies.set('username', formModel.value.username, { expires: 30 });
    Cookies.set('password', handleEncryptData(formModel.value.password), { expires: 30 });
    Cookies.set('rememberMe', formModel.value.rememberMe, { expires: 30 });
  } else {
    // 否则移除
    Cookies.remove('username');
    Cookies.remove('password');
    Cookies.remove('rememberMe');
  }
};

function rememberMeChange(val) {
  Cookies.set('rememberMe', val, { expires: 30 });
}

function getCookie() {
  const username = Cookies.get('username');
  const passwordStr = Cookies.get('password');
  const password = passwordStr ? handleDecryptData(passwordStr) : undefined;
  const rememberMe = Cookies.get('rememberMe');
  formModel.value = {
    username: username === undefined ? formModel.value.username : username,
    password: password === undefined ? formModel.value.password : password,
    rememberMe: rememberMe === undefined ? false : Boolean(rememberMe)
  };
}

function registrationStatusQuery() {
  customDialogRef.value.dialogVisible({
    title: '注册查询',
    param: { showRegistrationStatus: true },
    confirmText: '查询',
    confirm: () => {
      nextTick(() => {
        registerStatusQueryRef.value.handleQuery();
      });
    }
  });
}

const handleForgotPassword = () => {
  customDialogRef.value.dialogVisible({
    title: '忘记密码',
    param: { showForgotPassword: true },
    confirmText: '提交',
    confirm: async (done) => {
      const data = await forgotPasswordRef.value.validate();
      await apiSysUserPasswordForget(data);
      $modal.msgSuccess('密码修改成功,请使用新密码重新登录');
      done();
    }
  });
};

const init = async () => {
  pubConfig.value = await getPubConfig();
  getCookie();
};

onMounted(() => {
  init();
});
</script>

<style lang="scss" scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-width: 1000px;
  height: 100%;
  padding: 0;
  background: url('../../assets/images/login_images/login-background.jpg') no-repeat left center/100% 100%;

  .login-form {
    width: 400px;
    padding: 25px 25px 5px;
    background: #fff;
    border-radius: 15px;

    .login-title {
      $title-zh-spacing: 10px;

      .login-title__zh {
        font-size: 45px;
        font-weight: 400;
        line-height: 1;
        letter-spacing: $title-zh-spacing;
        color: rgb(0, 116, 192);
        text-align: center;
        font-family: YouSheBiaoTiHei, serif;
      }

      .login-title__en {
        padding: 20px $title-zh-spacing 20px 0;
        font-size: 16px;
        color: #b4b4b4;
        text-align: center;
      }
    }

    .el-input {
      height: 45px;

      :deep(.el-input__wrapper) {
        height: 45px;
        background-color: #f6f7fb;
        border-radius: 20px !important;
        box-shadow: none;
        overflow: hidden;
      }

      :deep(.el-input__inner) {
        background-color: transparent !important;
      }

      input {
        height: 45px;
      }
    }

    .submit {
      width: 100%;
      height: 2.7rem;
      font-size: 20px;
      font-weight: 700;
      border-radius: 20px;
      background-image: linear-gradient(#00b6fe, #0180e8);
      font-family: monospace;
    }

    .login-tip {
      font-size: 13px;
      color: #bfbfbf;
      text-align: center;
    }

    .login-code {
      width: 33%;
      height: 40px;
      float: right;

      img {
        cursor: pointer;
        vertical-align: middle;
      }
    }

    .login-link {
      display: flex;
      justify-content: space-between;
      margin-bottom: 25px;

      .el-checkbox {
        color: #019af2;
      }

      :deep(.el-link) {
        line-height: 32px;
        color: #019af2;
        vertical-align: baseline;
      }
    }
  }
}

@media screen and (width >= 1520px) {
  .login {
    background-repeat: no-repeat;
    background-size: 100% 100%;
  }
}

@media screen and (width <= 1140px) {
  .login {
    .login-form {
      left: 47%;
    }

    :deep(.el-input__inner) {
      height: 45px;
      background-color: #f6f7fb;
      border-radius: 0 !important;
      padding-left: 20px;
    }

    .submit {
      border-radius: 0 !important;
      box-shadow: none;
    }
  }
}

@media screen and (width <= 640px) {
  .login {
    .login-form {
      top: 30%;
      left: 0;
      width: 100%;
      padding: 50px 5% 30px;
    }
  }
}
</style>
