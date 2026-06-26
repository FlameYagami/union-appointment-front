<template>
  <el-dialog v-model="visible" :title="title" width="600px" append-to-body>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="140px">
      <el-form-item label="场地名称" prop="name">
        <el-input v-model="form.name" placeholder="请输入场地名称" maxlength="100" show-word-limit />
      </el-form-item>
      <el-form-item label="场地类型" prop="venueType">
        <el-select v-model="form.venueType" placeholder="请选择场地类型">
          <el-option v-for="dict in venue_type" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="位置/地址" prop="location">
        <el-input v-model="form.location" placeholder="请输入位置/地址" />
      </el-form-item>
      <el-form-item label="最大容纳人数" prop="maxCapacity">
        <el-input-number
          v-model="form.maxCapacity"
          :min="1"
          placeholder="请输入最大容纳人数"
          controls-position="right"
        />
      </el-form-item>
      <el-form-item label="联系人和联系方式" prop="contact">
        <el-input v-model="form.contact" placeholder="请输入联系人和联系方式" />
      </el-form-item>
      <el-form-item label="需要审批" prop="requireApproval">
        <el-radio-group v-model="form.requireApproval">
          <el-radio label="0">否</el-radio>
          <el-radio label="1">是</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="排序号" prop="orderNum">
        <el-input-number v-model="form.orderNum" :min="0" controls-position="right" />
      </el-form-item>
      <el-form-item label="场地描述" prop="description">
        <el-input v-model="form.description" :rows="3" type="textarea" placeholder="请输入场地描述" />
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
import { addVenue, editVenue, findVenue } from '@/api/activity/venue.js';
import { $modal } from '@/plugin/modal.js';
import { useDict } from '@/utils/dict/index.js';

const emit = defineEmits(['refresh', 'close']);
const { proxy } = getCurrentInstance();
const { venue_type } = useDict('venue_type');

const visible = ref(false);
const title = ref('');
const submitLoading = ref(false);
const formRef = ref();

const form = reactive({
  id: null,
  name: null,
  venueType: null,
  location: null,
  maxCapacity: null,
  contact: null,
  requireApproval: '0',
  orderNum: 1,
  description: null,
  remark: null
});

const rules = {
  name: [{ required: true, message: '场地名称不能为空', trigger: 'blur' }],
  venueType: [{ required: true, message: '场地类型不能为空', trigger: 'change' }],
  maxCapacity: [{ required: true, message: '最大容纳人数不能为空', trigger: 'blur' }]
};

function init(id) {
  visible.value = true;
  if (id) {
    title.value = '修改场地';
    findVenue(id).then((res) => {
      Object.assign(form, res.data);
    });
  } else {
    title.value = '新增场地';
    Object.assign(form, {
      id: null,
      name: null,
      venueType: null,
      location: null,
      maxCapacity: null,
      contact: null,
      requireApproval: '0',
      orderNum: 1,
      description: null,
      remark: null
    });
    formRef.value?.resetFields();
  }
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
    const action = form.id ? editVenue(form) : addVenue(form);
    action
      .then(() => {
        $modal.msgSuccess(form.id ? '修改成功' : '新增成功');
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
