<template>
  <el-dialog v-model="visible" title="添加黑名单" width="500px" append-to-body @close="handleClose">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="140px">
      <el-form-item label="用户" prop="userId">
        <el-select
          v-model="form.userId"
          :remote-method="searchUser"
          :loading="userLoading"
          placeholder="请选择用户"
          filterable
          remote
        >
          <el-option v-for="u in userOptions" :key="u.id" :label="u.nickname || u.username" :value="u.id">
            <span>{{ u.nickname || u.username }}</span>
            <span style="font-size: 12px; color: #999; margin-left: 8px">{{ u.deptNames }}</span>
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="封禁截止时间" prop="expireTime">
        <el-date-picker
          v-model="form.expireTime"
          type="datetime"
          value-format="YYYY-MM-DD HH:mm:ss"
          placeholder="留空表示永久封禁"
        />
      </el-form-item>
      <el-form-item label="封禁原因" prop="reason">
        <el-input v-model="form.reason" :rows="3" type="textarea" placeholder="请输入封禁原因" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="form.remark" :rows="2" type="textarea" placeholder="请输入备注" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button :loading="submitLoading" type="primary" @click="handleSubmit">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { addBlacklist } from '@/api/activity/venue.js';
import { listUser } from '@/api/system/user/user.js';
import { $modal } from '@/plugin/modal.js';

const emit = defineEmits(['refresh', 'close']);
const { proxy } = getCurrentInstance();
const visible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
const userLoading = ref(false);
const userOptions = ref([]);

const form = reactive({
  userId: null,
  expireTime: null,
  reason: null,
  remark: null
});

function getPageRows(res) {
  return Array.isArray(res.data) ? res.data : res.data?.rows || [];
}
const rules = {
  userId: [{ required: true, message: '用户不能为空', trigger: 'change' }]
};

function searchUser(query) {
  if (!query) return;
  userLoading.value = true;
  listUser({ pageNum: 1, pageSize: 20, nickname: query })
    .then((res) => {
      userOptions.value = getPageRows(res);
    })
    .finally(() => {
      userLoading.value = false;
    });
}

function init() {
  visible.value = true;
  formRef.value?.resetFields();
  Object.assign(form, { userId: null, expireTime: null, reason: null, remark: null });
  userOptions.value = [];
}

function handleClose() {
  visible.value = false;
  formRef.value?.resetFields();
  emit('close');
}

function handleSubmit() {
  formRef.value.validate((valid) => {
    if (!valid) return;
    submitLoading.value = true;
    addBlacklist(form)
      .then(() => {
        $modal.msgSuccess('添加成功');
        emit('refresh');
        handleClose();
      })
      .finally(() => {
        submitLoading.value = false;
      });
  });
}

defineExpose({ init });
</script>
