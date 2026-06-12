<template>
  <div class="user-details">
    <el-form
      ref="formRef"
      :disabled="isDisabled"
      :hide-required-asterisk="isDisabled"
      :model="form"
      :rules="rules"
      :label-width="80"
    >
      <FormCard>
        <el-form-item v-if="detailStatus === 'add'" label="用户类型" prop="userType">
          <el-select v-model="form.userType" placeholder="请选择用户类型" clearable>
            <el-option v-for="item in user_type" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="detailStatus === 'add'" label="账号" prop="username">
          <el-input v-model="form.username" :maxlength="32" placeholder="请输入账号" show-word-limit clearable />
        </el-form-item>
        <el-form-item v-if="detailStatus === 'add'" label="密码" prop="password">
          <el-input v-model="form.password" placeholder="请输入密码" show-password type="password" clearable />
        </el-form-item>
        <el-form-item :class="{ 'alone-row': detailStatus !== 'add' }" label="姓名" prop="nickname">
          <el-input v-model="form.nickname" :maxlength="32" placeholder="请输入姓名" show-word-limit clearable />
        </el-form-item>
        <el-form-item class="alone-row" label="归属部门" prop="deptIds">
          <el-tree-select
            v-model="form.deptIds"
            :data="deptOptions"
            :multiple-limit="5"
            :props="{ value: 'id', label: 'name', children: 'children', disabled: 'disabled' }"
            check-strictly
            multiple
            filterable
            placeholder="请选择归属部门"
            style="width: 100%"
            clearable
            value-key="id"
          />
        </el-form-item>
        <el-form-item class="alone-row" label="角色" prop="roleIds">
          <el-select v-model="form.roleIds" :multiple-limit="5" multiple placeholder="请选择角色" clearable>
            <template v-for="item in roleOptions" :key="item.value">
              <el-option
                v-if="!item.hidden"
                :key="item.id"
                :disabled="item.disabled"
                :label="item.name"
                :value="item.id"
              />
            </template>
          </el-select>
        </el-form-item>
        <el-form-item label="用户状态" prop="dataStatus">
          <el-radio-group v-model="form.dataStatus">
            <el-radio v-for="dict in data_status" :key="dict.value" :label="dict.value">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
      </FormCard>
    </el-form>
  </div>
</template>

<script setup>
import { getRoleMgmtLabel } from '@/api/system/role/role.js';
import { apiGetSysUser } from '@/api/system/user/user.js';
import { DATA_STATUS } from '@/meta/base.js';
import { useDict } from '@/utils/dict/index.js';
import { checkPassword, telephoneRegExp } from '@/utils/validate.js';

defineOptions({ name: 'UserDetails' });
const props = defineProps({
  deptOptions: { type: Array, default: () => [] },
  disabled: { type: Boolean, default: false },
  detailStatus: { type: String, default: 'info' }
});

const { data_status, user_type } = useDict('data_status', 'user_type');
const formRef = ref(null);
const form = ref({
  /** 账号状态(1:正常, 0:停用) **/
  dataStatus: DATA_STATUS.ENABLE.code,
  /** 所属部门id集合 **/
  deptIds: [],
  /** 身证件敏感信息 **/
  // idcard: undefined,
  /** 姓名 **/
  nickname: undefined,
  /** 密码 **/
  password: undefined,
  /** 角色id集合 **/
  roleIds: [],
  /** 手机号 **/
  // telephone: undefined,
  /** 用户类型(1:管理员, 2:院内人员, 3:对接厂商, 4:外部机构) **/
  userType: undefined,
  /** 账号**/
  username: undefined,
  id: undefined
});

const rules = ref({
  username: [
    { required: true, message: '用户账号不能为空', trigger: 'blur' },
    { min: 2, max: 20, message: '用户账号长度必须介于 2 和 20 之间', trigger: 'blur' }
  ],
  nickname: [{ required: true, message: '用户姓名不能为空', trigger: 'blur' }],
  password: [
    { required: true, message: '用户密码不能为空', trigger: 'blur' },
    { required: true, validator: checkPassword, trigger: 'blur' }
  ],
  deptIds: [{ required: true, message: '部门不能为空', trigger: ['blur', 'change'] }],
  roleIds: [{ required: true, message: '角色不能为空', trigger: ['blur', 'change'] }],
  telephone: [
    { required: true, message: '手机号码不能为空', trigger: 'blur' },
    { pattern: telephoneRegExp, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  userType: [{ required: true, message: '用户类型不能为空', trigger: 'blur' }]
});
const roleOptions = ref([]);

const isDisabled = computed(() => props.disabled || props.detailStatus === 'info');

function getRoleOptions() {
  getRoleMgmtLabel().then((response) => {
    roleOptions.value = response.data;
  });
}

function handleValidate() {
  return new Promise((resolve, reject) => {
    formRef.value.validate((valid) => {
      if (!valid) {
        reject();
        return;
      }
      resolve(form.value);
    });
  });
}

function getDetail(id) {
  return apiGetSysUser(id).then((response) => {
    form.value = response.data;
  });
}

onMounted(() => {
  getRoleOptions();
});

defineExpose({
  handleValidate,
  getDetail
});
</script>

<style lang="scss" scoped>
@use 'sass:color';

.user-details {
  :deep(.el-form) {
    input {
      background-color: rgb(255, 255, 255, 0%) !important;

      &:-webkit-autofill {
        transition: background-color 5000s ease-in-out 0s;
        -webkit-text-fill-color: #333 !important;
      }

      &:-webkit-autofill:focus {
        -webkit-text-fill-color: #333 !important;
      }
    }

    .is-disabled {
      .el-tag {
        pointer-events: none;
        user-select: none;
      }
    }
  }
}
</style>
