<script setup>
import { translate } from '@/i18n/index.js';
import { $modal } from '@/plugin/modal.js';
import useUserStore from '@/store/modules/user.js';
import { toLoginRoute } from '@/utils/routes.js';

defineOptions({ name: 'VabAvatar' });

const router = useRouter();
const route = useRoute();

const userStore = useUserStore();
const { nickname, username } = storeToRefs(userStore);
const { logOut } = userStore;

const active = ref(false);

const handleVisibleChange = (val) => {
  active.value = val;
};
const commandMap = {
  'logout': handleLogOut,
  'profile': toProfile
};

function handleLogOut() {
  $modal
    .confirm('确定退出系统吗？')
    .then(() => logOut())
    .then(() => toLoginRoute())
    .catch(() => {});
}

function toProfile() {
  router.push({ name: 'SystemUserProfile' });
}

const handleCommand = (command) => {
  if (commandMap[command] instanceof Function) {
    commandMap[command]();
  }
};
</script>

<template>
  <el-dropdown
    placement="bottom-end"
    popper-class="avatar-popper"
    @command="handleCommand"
    @visible-change="handleVisibleChange"
  >
    <div class="avatar-dropdown">
      <p class="user-name">
        <span :title="nickname"
          ><b>{{ nickname }}</b
          >[{{ username }}]</span
        >
        <svg-icon icon="line-arrow-down" />
      </p>
    </div>
    <template #dropdown>
      <el-dropdown-menu>
        <slot name="dropdown">
          <el-dropdown-item command="profile">
            <svg-icon icon="line-user" />
            <span>{{ translate('个人中心') }}</span>
          </el-dropdown-item>
        </slot>
        <el-dropdown-item command="logout">
          <svg-icon icon="line-switch-btn" />
          <span>{{ translate('退出登录') }}</span>
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<style lang="scss">
@use 'sass:color';

.operation-manual-modal {
  .operation-manual {
    .operation-manual-item {
      color: $base-color-primary;
      cursor: pointer;

      &:hover {
        color: color.mix(#fff, $base-color-primary, 60%);
      }
    }
  }

  .el-message-box__btns {
    justify-content: center;
  }
}

.avatar-popper {
  .el-popper__arrow {
    left: calc(50% - 5px) !important;
  }
}
</style>

<style lang="scss" scoped>
.avatar-dropdown {
  display: flex;
  place-content: center center;
  place-items: center center;
  user-select: none;

  &:hover {
    .user-name .svg-icon {
      rotate: 180deg;
    }
  }

  .user-name {
    position: relative;
    display: flex;
    align-items: center;
    align-content: center;
    flex-shrink: 0;
    height: 20px;
    line-height: 20px;
    cursor: pointer;
    margin-left: 6px;

    // span {
    //   //max-width: 100px;
    //   font-size: 14px;
    //   font-weight: 700;
    //   overflow: hidden;
    //   white-space: nowrap;
    //   text-overflow: ellipsis;
    //
    //   & > span {
    //     font-size: 14px;
    //     font-weight: 400;
    //   }
    // }

    .svg-icon {
      margin-left: 3px !important;
      margin-right: 0 !important;
    }
  }
}
</style>
