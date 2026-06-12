<template>
  <el-form-item label="验证码" prop="code" class="form-item-code">
    <el-input v-model.trim="smsCode" :maxlength="6" clearable placeholder="请输入验证码" />
    <ct-button :disabled="codeEffectiveTime > 0" type="primary" @click="handleSend">
      获取验证码&nbsp;<span v-if="codeEffectiveTime > 0">{{ codeEffectiveTime }}</span>
    </ct-button>
  </el-form-item>
</template>

<script setup>
import { apiUserInfoSmsCode } from '@/api/system/user/user-info.js';
import useUserStore from '@/store/modules/user.js';

defineOptions({ name: 'SmsCode' });
const props = defineProps({
  countdownCount: { type: Number, default: 60 },
  telephone: { type: String, default: '' },
  getCodeHandler: { type: Function, default: null }
});

const smsCode = defineModel('modelValue', { required: true, default: '', type: String });

const codeEffectiveTime = ref(undefined);

function countdown(seconds, onTick, onComplete) {
  let remaining = seconds;
  remaining--;
  const timer = setInterval(() => {
    if (onTick) {
      onTick(remaining);
    }
    remaining--;
    if (remaining < 0) {
      clearInterval(timer);
      if (onComplete) {
        onComplete();
      }
    }
  }, 1000);
}

const handleSend = async () => {
  if (props.getCodeHandler instanceof Function) {
    await props.getCodeHandler();
  } else {
    await getCode(useUserStore().telephone);
  }
  codeEffectiveTime.value = props.countdownCount;
  countdown(props.countdownCount, (remaining) => {
    codeEffectiveTime.value = remaining;
  });
};

const getCode = async (telephone) => {
  await apiUserInfoSmsCode({ type: '10', telephone });
};
</script>

<style scoped lang="scss">
.form-item-code {
  .el-form-item__content {
    .el-input {
      width: 160px;
      margin-right: 15px;
    }
  }
}
</style>
