<template>
  <el-dropdown :popper-class="!roleLabelList.length ? 'switch-role-popper' : ''" @command="commandChange">
    <span>
      {{ roleLabel }}
      <svg-icon v-if="roleLabelList.length > 0" icon="line-arrow-down" />
    </span>
    <template v-if="roleLabelList.length" #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item v-for="item in roleLabelList" :command="item.id">
          <span>{{ item.name }}</span>
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script setup>
import { apiSysPermissionRoleChange } from '@/api/menu.js';
import useRoutesStore from '@/store/modules/routes.js';
import useUserStore from '@/store/modules/user.js';

defineOptions({ name: 'SwitchRole' });

const emit = defineEmits(['dropdown-change']);

const router = useRouter();

const userStore = useUserStore();
const { getInfo } = userStore;
const { setRoutes } = useRoutesStore();
const { roleLabels, roleId } = storeToRefs(userStore);

const roleLabelList = computed(() => roleLabels.value.filter((item) => item.id !== roleId.value));
const roleLabel = computed(() => roleLabels.value.find((item) => item.id === roleId.value)?.name);

async function commandChange(val) {
  if (roleId.value === val) return;

  await apiSysPermissionRoleChange(val);
  const { roleId: userRoleId } = await getInfo();
  await setRoutes(userRoleId);
  await router.push({ path: '/', replace: true });
}
</script>

<style lang="scss">
.switch-role-popper {
  .el-popper__arrow {
    display: none;
  }
}
</style>
<style lang="scss" scoped>
.el-dropdown {
  $color: $base-color-primary;

  .el-tooltip__trigger {
    height: 32px;
    padding: 0 16px;
    font-weight: 600;
    line-height: 32px;
    text-align: center;
    background-color: #f3f5fa;
    border-radius: 16px;
    white-space: nowrap;

    .svg-icon {
      font-size: 14px !important;
    }

    &:hover {
      i {
        rotate: 180deg;
      }
    }
  }
}

:deep(.el-select) {
  width: 150px;

  --el-select-border-color-hover: transparent;
  --el-select-disabled-border: transparent;
  --el-select-input-focus-border-color: transparent;

  .el-input {
    --el-input-focus-border: transparent;
    --el-input-border-color: transparent;

    .el-input__wrapper {
      background-color: #ddd;
      border-radius: calc(var(--el-input-height) / 2);
    }

    .el-input__inner {
      user-select: none;
    }
  }
}
</style>
