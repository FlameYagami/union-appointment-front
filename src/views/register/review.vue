<template>
  <InfoContainer :back-to="{ name: 'RegisterPage' }">
    <template #header-toolbar-buttons v-if="route.query.review" v-hasPermi="['server:sys-register:review']">
      <el-button type="primary" @click="handlePass">通过</el-button>
      <el-button type="danger" @click="handleRejection">驳回</el-button>
    </template>
    <template #content>
      <RegisterForm ref="registerFormRef" :is-review-info="!!route.query.id" disabled />
      <CustomDialog ref="customDialogRef">
        <ReviewPrompt ref="reviewPromptRef" />
      </CustomDialog>
    </template>
  </InfoContainer>
</template>

<script setup>
import { getSysUserRegister, sysUserRegisterReview } from '@/api/register.js';
import { $modal } from '@/plugin/modal.js';
import useTabsStore from '@/store/modules/tabs.js';
import RegisterForm from '@/views/register/components/RegisterForm.vue';

defineOptions({ name: 'RegisterReview' });
const route = useRoute();

const { delVisitedRoute } = useTabsStore();
const registerFormRef = ref(null);
const customDialogRef = ref(null);
const reviewPromptRef = ref(null);

function getDetail() {
  getSysUserRegister(route.query.id || route.query.review).then((res) => {
    if (res.code === 1) {
      registerFormRef.value.handleEcho(res.data);
    }
  });
}

/**
 * 通过
 */
function handlePass() {
  customDialogRef.value.dialogVisible({
    title: '通过',
    confirm: (done) => {
      reviewPromptRef.value
        .validate()
        .then((data) => sysUserRegisterReview({ id: route.query.review, remark: data.content, reviewResult: '1' }))
        .then((res) => {
          if (res.code === 1) {
            $modal.msgSuccess('操作成功');
            delVisitedRoute({ to: { name: 'RegisterPage' } });
            done();
          }
        });
    }
  });
}

/**
 * 驳回
 */
function handleRejection() {
  customDialogRef.value.dialogVisible({
    title: '驳回',
    loadData: async () => reviewPromptRef.value.switchReject(),
    confirm: (done) => {
      reviewPromptRef.value
        .validate()
        .then((data) => sysUserRegisterReview({ id: route.query.review, remark: data.content, reviewResult: '0' }))
        .then((res) => {
          if (res.code === 1) {
            $modal.msgSuccess('操作成功');
            delVisitedRoute({ to: { name: 'RegisterPage' } });
            done();
          }
        });
    }
  });
}

getDetail();
</script>

<style lang="scss" scoped>
:deep(.register-form) {
  padding: $base-gap-lg;
  grid-template-columns: 1fr;
}
</style>
