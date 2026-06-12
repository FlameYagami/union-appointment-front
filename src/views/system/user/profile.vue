<template>
  <div class="app-container">
    <div class="app-container__aside">
      <div class="clearfix">
        <span>个人信息</span>
      </div>
      <ul class="list-group">
        <li class="list-group-item">
          <div class="svg-title">
            <svg-icon icon="user" />
            <span>账号</span>
          </div>
          <p class="pull-right">{{ username }}</p>
        </li>
        <li class="list-group-item">
          <div class="svg-title">
            <svg-icon icon="phone" />
            <span>手机号码</span>
          </div>
          <p class="pull-right">{{ formModel.telephone }}</p>
        </li>
        <li class="list-group-item">
          <div class="svg-title">
            <svg-icon icon="tree" />
            <span>所属地区</span>
          </div>
          <p v-if="formModel.deptNames" class="pull-right"><span v-html="formModel.deptNames"></span></p>
        </li>
        <li class="list-group-item">
          <div class="svg-title">
            <svg-icon icon="peoples" />
            <span>所属角色</span>
          </div>
          <p class="pull-right"><span v-html="formModel.roleNames"></span></p>
        </li>
        <!--<li class="list-group-item">-->
        <!--  <div class="svg-title">-->
        <!--    <svg-icon icon="peoples" />-->
        <!--    <span>用户类型</span>-->
        <!--  </div>-->
        <!--  <p class="pull-right"><span v-html="USER_TYPE.getIntroByCode(formModel.userType)"></span></p>-->
        <!--</li>-->
        <li class="list-group-item">
          <div class="svg-title">
            <svg-icon icon="date" />
            <span>创建日期</span>
          </div>
          <p class="pull-right">{{ formModel.createTime }}</p>
        </li>
      </ul>
    </div>
    <div class="app-container__content">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="基本资料" name="userinfo">
          <user-info ref="userInfoRef">
            <template #footer-buttons>
              <el-form-item>
                <el-button type="danger" @click="close">关闭</el-button>
                <el-button type="primary" @click="submit">保存</el-button>
              </el-form-item>
            </template>
          </user-info>
        </el-tab-pane>
        <el-tab-pane label="修改密码" name="resetPwd">
          <reset-pwd :id="formModel.userId" />
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { getUserProfile } from '@/api/system/user/user.js';
import useTabsStore from '@/store/modules/tabs.js';
import useUserStore from '@/store/modules/user.js';
import ResetPwd from '@/views/system/user/components/ResetPwd.vue';
import UserInfo from '@/views/system/user/components/UserInfo.vue';

defineOptions({ name: 'SystemUserProfile' });

const { username, nickname } = storeToRefs(useUserStore());
const { delVisitedRoute } = useTabsStore();

const activeTab = ref('userinfo');
const userInfoRef = ref(null);
const formModel = ref({
  userId: ''
});

function getUser() {
  getUserProfile().then((response) => {
    response.data.roleNames = response.data.roleNames.replace(/\,/g, ', ');
    response.data.deptNames = response.data.deptNames ? response.data.deptNames.replace(/\,/g, ', ') : '';
    formModel.value = response.data;
    userInfoRef.value.echoData(response.data);
  });
}

async function submit() {
  await userInfoRef.value.submit();
  await useUserStore().getInfo();
}

function close() {
  delVisitedRoute();
}

onMounted(() => {
  getUser();
});
</script>

<style lang="scss" scoped>
.app-container {
  background-color: transparent;
  grid-template-columns: 3fr 5fr;

  & > div {
    height: min-content;
    padding: $base-gap-lg;
    background-color: #fff;
    border-radius: $base-border-radius-lg;
  }

  :deep(.el-tabs__item) {
    font-size: 16px;
    font-weight: 600;
  }

  .clearfix {
    position: relative;
    height: 40px;
    margin-bottom: 15px;

    &::after {
      position: absolute;
      bottom: 0;
      left: 0;
      z-index: var(--el-index-normal);
      width: 100%;
      height: 2px;
      background-color: var(--el-border-color-light);
      content: '';
    }

    & > span {
      font-size: 16px;
      font-weight: 600;
      line-height: 40px;
    }
  }

  .list-group {
    .list-group-item {
      display: flex;
      align-items: flex-start;
      width: 100%;
      background-clip: content-box;
      padding-bottom: 16px;

      &:last-child {
        padding-bottom: 0;
      }

      .svg-title {
        display: flex;
        align-items: center;
        font-weight: 600;
        white-space: nowrap;

        .svg-icon {
          font-size: 16px;
          margin-right: 10px;
        }

        & > span {
          width: 56px;
          text-align-last: justify;
        }
      }

      .pull-right {
        margin-left: 10px;
        white-space: nowrap;

        & > span {
          white-space: wrap;
        }
      }
    }
  }

  :deep(.form-card__content) {
    padding: 0;
  }
}
</style>
