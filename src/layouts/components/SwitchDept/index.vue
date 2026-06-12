<template>
  <el-dropdown :popper-class="!deptLabelList.length ? 'switch-role-popper' : ''" @command="commandChange">
    <span>
      {{ deptLabel }}
      <svg-icon v-if="deptLabelList.length > 0" icon="line-arrow-down" />
    </span>
    <template v-if="deptLabelList.length" #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item v-for="item in deptLabelList" :command="item.id">
          <span>{{ item.name }}</span>
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script setup>
import { deptChange } from '@/api/menu.js';
import useRoutesStore from '@/store/modules/routes.js';
import useUserStore from '@/store/modules/user.js';

defineOptions({ name: 'SwitchDept' });

const emit = defineEmits(['dropdown-change']);

const router = useRouter();

const userStore = useUserStore();
const { getInfo } = userStore;
const { setRoutes } = useRoutesStore();
const { deptLabels, deptId } = storeToRefs(userStore);

const deptLabelList = computed(() => deptLabels.value.filter((item) => item.id !== deptId.value));
const deptLabel = computed(() => deptLabels.value.find((item) => item.id === deptId.value)?.name);

async function commandChange(val) {
  if (deptId.value === val) return;

  await deptChange(val);
  const { deptId: userRoleId } = await getInfo();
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
