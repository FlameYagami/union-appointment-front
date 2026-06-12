<template>
  <el-form ref="formRef" :model="formModel" :rules="formRules" label-width="80px">
    <form-card :class="{ 'grid-alone-row': !hideButton }">
      <el-form-item label="姓名" prop="nickname">
        <el-input
          v-model.trim="formModel.nickname"
          :maxlength="32"
          placeholder="请输入姓名"
          show-word-limit
          clearable
        />
      </el-form-item>
      <el-form-item label="手机号码" prop="telephone">
        <el-input
          v-model="formModel.telephone"
          :maxlength="11"
          placeholder="请输入手机号码"
          show-word-limit
          clearable
        />
      </el-form-item>
      <el-form-item label="证件类型" prop="cardType">
        <el-select v-model="formModel.cardType" clearable :disabled="isDisabledCard" placeholder="请选择证件类型">
          <el-option v-for="dict in card_type" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="证件号" prop="cardNumber">
        <el-input
          v-model.trim="formModel.cardNumber"
          :maxlength="18"
          :disabled="isDisabledCard"
          placeholder="请输入证件号"
          show-word-limit
          clearable
          @blur="cardNumberBlur"
        />
      </el-form-item>
      <el-form-item label="性别" prop="gender">
        <el-select v-model="formModel.gender" clearable placeholder="请选择性别">
          <el-option v-for="dict in gender" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="生日" prop="birthday">
        <el-date-picker v-model="formModel.birthday" placeholder="请选择生日" clearable value-format="YYYY-MM-DD" />
      </el-form-item>
      <slot name="footer-buttons"></slot>
    </form-card>
  </el-form>
</template>

<script setup>
import { updateUserProfile } from '@/api/system/user/user.js';
import { CARD_TYPE } from '@/meta/system.js';
import { $modal } from '@/plugin/modal.js';
import { $lodash } from '@/plugin/tool.js';
import useTabsStore from '@/store/modules/tabs.js';
import { useDict } from '@/utils/dict/index.js';
import { analysisIdCardInfo } from '@/utils/index.js';
import { telephoneRegExp, verifyIDCard } from '@/utils/validate.js';

defineOptions({ name: 'UserInfo' });
const props = defineProps({
  hideButton: { type: Boolean, default: false }
});
const { gender, card_type } = useDict('gender', 'card_type');
const { delVisitedRoute } = useTabsStore();

const formRef = ref(null);
const isDisabledCard = ref(false);
const formModel = ref({
  id: '',
  nickname: '',
  telephone: '',
  gender: '',
  cardType: '',
  cardNumber: '',
  birthday: ''
});

const formRules = ref({
  nickname: [{ required: true, message: '姓名不能为空', trigger: 'blur' }],
  telephone: [
    { required: true, message: '手机号码不能为空', trigger: 'blur' },
    { pattern: telephoneRegExp, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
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
  gender: [{ required: true, message: '性别不能为空', trigger: 'change' }]
});

async function submit() {
  const data = await validate();
  if (!data) return;
  await updateUserProfile(data);
  $modal.msgSuccess('修改成功');
}

/** 提交按钮 */
async function validate() {
  await formRef.value.validate();
  return $lodash.cloneDeep(formModel.value);
}

const cardNumberBlur = () => {
  const { birth, gender } = analysisIdCardInfo(formModel.value.cardNumber);
  if (birth && gender) {
    formModel.value.birthday = birth;
    formModel.value.gender = gender;
  }
};

function echoData(data) {
  formModel.value = Object.keys(formModel.value).reduce((acc, key) => {
    acc[key] = data[key];
    return acc;
  }, {});
  isDisabledCard.value = !!formModel.value.cardType && !!formModel.value.cardNumber;
  setTimeout(() => {
    formRef.value.clearValidate();
  });
}

defineExpose({
  echoData,
  validate,
  submit
});
</script>
