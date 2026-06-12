<template>
  <div class="register">
    <div class="register-header">
      <div class="register-header_start">
        <img alt="" src="@/assets/images/logo/logo.png" />
        <span>{{ appTitle }}</span>
      </div>
    </div>
    <div class="register-box">
      <div class="register-box__inner">
        <div class="register-box-back">
          <router-link :to="{ name: 'Login' }">
            <SvgIcon icon="line-back" />
            返回登录
          </router-link>
        </div>
        <h3 class="title">欢迎注册</h3>
        <RegisterForm ref="registerFormRef" class="none-label">
          <template #default>
            <el-form-item>
              <el-button
                :loading="loading"
                size="large"
                style="width: 100%"
                type="primary"
                @click.prevent="handleRegister"
              >
                <span v-if="!loading">注 册</span>
                <span v-else>注 册 中...</span>
              </el-button>
              <div style="width: 100%; text-align: center; margin-top: 10px">
                <router-link :to="{ name: 'Login' }">使用已有账户登录</router-link>
              </div>
            </el-form-item>
          </template>
        </RegisterForm>
      </div>
    </div>
  </div>
</template>

<script setup>
import { register } from '@/api/register.js';
import { $modal } from '@/plugin/modal.js';
import useSettingsStore from '@/store/modules/settings.js';
import useUserStore from '@/store/modules/user.js';
import { randomString } from '@/utils//index.js';
import authUtils from '@/utils/auth.js';
import { handleEncryptData, setCryptoEnabled } from '@/utils/network/crypto.js';
import { rsaEncrypt } from '@/utils/network/jsencrypt.js';
import RegisterForm from '@/views/register/components/RegisterForm.vue';

defineOptions({ name: 'Register' });

const router = useRouter();
const settingStore = useSettingsStore();
const { getTitle: appTitle } = storeToRefs(settingStore);

const loading = ref(false);
const registerFormRef = ref(null);
let cryptoKey = '';

function handleRegister() {
  loading.value = true;
  registerFormRef.value
    .submit()
    .then((data) => {
      delete data.confirmPassword;
      const aesKey = randomString(16);
      const aesIv = randomString(16);
      const aesStr = aesKey + '|' + aesIv;
      authUtils.setCarnet(aesStr);
      data.carnet = rsaEncrypt(aesStr, cryptoKey);
      data.password = handleEncryptData(data.password, authUtils.kernel(), authUtils.initial());
      register(data)
        .then((res) => {
          $modal
            .confirm({
              message: `恭喜你，您的账号“${data.username}”注册申请提交成功，需等待审核通过！`,
              showCancelButton: false
            })
            .then(() => {
              router.push({ name: 'Login' });
            })
            .catch(() => {});
        })
        .catch(() => {
          loading.value = false;
        });
    })
    .catch(() => {
      loading.value = false;
    });
}

function addGetPubKey() {
  useUserStore()
    .getPubConfig()
    .then((data) => {
      cryptoKey = data.cryptoKey;
      setCryptoEnabled(data.cryptoEnabled);
    });
}

onMounted(() => {
  addGetPubKey();
});
</script>

<style lang="scss" scoped>
.register {
  $register-header-height: 60px;

  width: 100vw;
  height: 100%;

  .register-header {
    height: $register-header-height;
    background-color: #fff;

    .register-header_start {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      height: 100%;

      img {
        width: 40px;
        margin: 20px;
      }

      span {
        font-size: 24px;
        font-weight: bold;
        color: rgb(0, 116, 192);
      }
    }
  }

  .register-box {
    height: calc(100% - $register-header-height);
    padding: $base-gap-lg;
    overflow: auto hidden;

    .register-box__inner {
      width: 80%;
      min-width: 800px;
      height: 100%;
      margin: 0 auto;
      padding: $base-gap-lg;
      background: #fff;
      border-radius: 6px;
      overflow: hidden auto;
    }

    .register-box-back {
      width: 100%;
      align-self: flex-start;

      & > a {
        display: flex;
        align-items: center;
        width: min-content;
        margin: 0;
        padding: 0;
        line-height: 20px;
        color: #666;
        cursor: pointer;
        white-space: nowrap;

        &:hover {
          color: var(--el-color-primary);
        }

        i {
          margin-right: 6px;
        }
      }
    }

    .title {
      margin: 0 auto 20px;
      font-size: 26px;
      color: #707070;
      text-align: center;
    }
  }

  .register-form {
    width: min-content;
    margin: 0 auto;
    grid-template-columns: 1fr;

    :deep(.el-form-item) {
      width: 600px;

      .el-input__wrapper {
        width: 100%;
      }

      .input-icon {
        width: 14px;
        height: 39px;
        margin-left: 0;
      }
    }
  }
}
</style>
