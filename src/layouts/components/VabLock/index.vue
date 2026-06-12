<script setup>
import { translate } from '@/i18n/index.js';
import useSettingsStore from '@/store/modules/settings.js';

const vFocus = {
  mounted(el) {
    el.querySelector('input')?.focus();
  }
};
const settingsStore = useSettingsStore();
const { theme, lock, title } = storeToRefs(settingsStore);
const { handleLock: _handleLock, handleUnLock: _handleUnLock } = settingsStore;

const background = ref(
  'https://fastly.jsdelivr.net/gh/' +
    'chuzh' +
    'ixin/image/vab-im' +
    'age-lock/' +
    `${Math.round(Math.random() * 31)}.jpg`
);
const randomBackground = () => {
  background.value =
    'https://fastly.jsdelivr.net/gh/' +
    'chuzh' +
    'ixin/image/vab-im' +
    'age-lock/' +
    `${Math.round(Math.random() * 31)}.jpg`;
};

const validatePass = (rule, value, callback) => {
  if (value === '' || value !== '123456') {
    callback(new Error('请输入正确的密码'));
  } else {
    callback();
  }
};

const formRef = ref();
const form = ref({
  password: '123456'
});
const rules = {
  password: [{ validator: validatePass, trigger: 'blur' }]
};

let lockIcon = true;
const handleUnLock = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      lockIcon = false;
      setTimeout(async () => {
        await _handleUnLock();
        lockIcon = true;
        await randomBackground();
        const el = document.querySelector('.vab-side-bar');
        if (el) el.removeAttribute('style');
      }, 500);
    }
  });
};

const handleLock = () => {
  _handleLock();
  const el = document.querySelector('.vab-side-bar');
  if (el) el.style.display = 'none';
};
</script>

<template>
  <div>
    <svg-icon v-if="theme.showLock" icon="line-unlock" @click="handleLock" />
    <transition v-if="theme.showLock" mode="out-in" name="fade-transform">
      <div v-if="lock" class="vab-screen-lock">
        <div
          :style="{
            background: `fixed url(${background}) center`,
            backgroundSize: '100% 100%',
            filter: 'blur(10px)'
          }"
          class="vab-screen-lock-background"
        ></div>

        <div class="vab-screen-lock-content">
          <div class="vab-screen-lock-content-title">
            <!--<el-avatar :size="180" :src="avatar" />-->
            <svg-icon :icon="lockIcon ? 'line-lock' : 'line-unlock'" />
            {{ title }} {{ translate('屏幕已锁定') }}
          </div>
          <div class="vab-screen-lock-content-form">
            <el-form ref="formRef" :model="form" :rules="rules" @submit.prevent>
              <el-form-item :label-width="0" label="" prop="password">
                <el-input
                  v-model="form.password"
                  v-focus
                  autocomplete="off"
                  placeholder="请输出密码123456"
                  type="password"
                >
                  <template #suffix>
                    <el-button native-type="submit" type="primary" @click="handleUnLock">
                      <svg-icon :icon="lockIcon ? 'line-lock' : 'line-unlock'" />
                      {{ translate('解锁') }}
                    </el-button>
                  </template>
                </el-input>
              </el-form-item>
            </el-form>
          </div>
          <span @click="randomBackground">{{ translate('切换壁纸') }}</span>
        </div>
      </div>
    </transition>
  </div>
</template>

<style lang="scss" scoped>
.vab-screen-lock {
  position: fixed;
  z-index: $base-z-index + 10;
  //z-index: $base-z-index;
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: bold;
  background-color: rgb(255, 255, 255, 60%);
  transition: $base-transition;
  backdrop-filter: blur(10px);
  flex-wrap: wrap;
  inset: 0;

  &-background {
    position: absolute;
    z-index: $base-z-index + 11;
    inset: 0;
    //z-index: $base-z-index - 1;
  }

  &-content {
    //z-index: $base-z-index;
    z-index: $base-z-index + 12;
    padding: 40px 95px;
    color: #252a30;
    text-align: center;
    background: rgb(255, 255, 255, 60%);
    border-radius: 15px;
    backdrop-filter: blur(10px);

    > span {
      font-size: $base-font-size-sm;
      cursor: pointer;
    }

    &-title {
      line-height: 50px;
      color: #252a30;
      text-align: center;

      .ri-lock-line,
      .ri-lock-unlock-line {
        display: block;
        margin: auto !important;
        font-size: 30px;
        color: #252a30 !important;
        transition: $base-transition;
      }
    }

    &-form {
      :deep() {
        .el-input__inner {
          width: 280px;
          height: 40px;
          line-height: 40px;
        }

        .el-input__wrapper {
          padding-right: 0;

          .el-input__suffix {
            right: 0;

            .el-button {
              height: 40px;
              line-height: 40px;
              border-bottom-left-radius: 0;
              border-top-left-radius: 0;

              i {
                margin-left: 0 !important;
              }
            }

            .el-input__validateIcon {
              display: none;
            }
          }
        }
      }
    }
  }

  @media (width <= 576px) {
    .vab-screen-lock-content {
      width: auto !important;
      margin: 5vw;
    }
  }
}
</style>
