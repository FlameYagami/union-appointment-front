<template>
  <el-dialog v-model="visible" :title="title" width="500px" append-to-body>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
      <el-form-item label="场地" prop="venueId">
        <el-select v-model="form.venueId" :disabled="!!form.id" placeholder="请选择场地" filterable>
          <el-option v-for="item in venueList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="排期名称" prop="name">
        <el-input v-model="form.name" placeholder="请输入排期名称，如：周一上午场" />
      </el-form-item>
      <el-form-item label="预约日期" prop="scheduleDate">
        <el-date-picker
          v-model="form.scheduleDate"
          value-format="YYYY-MM-DD"
          type="date"
          placeholder="请选择预约日期"
        />
      </el-form-item>
      <el-form-item label="开始时间" prop="startTime">
        <el-time-picker v-model="form.startTime" value-format="HH:mm" format="HH:mm" placeholder="请选择开始时间" />
      </el-form-item>
      <el-form-item label="结束时间" prop="endTime">
        <el-time-picker v-model="form.endTime" value-format="HH:mm" format="HH:mm" placeholder="请选择结束时间" />
      </el-form-item>
      <el-form-item label="最大预约人数" prop="maxCount">
        <el-input-number v-model="form.maxCount" :min="1" placeholder="请输入最大预约人数" controls-position="right" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="form.status">
          <el-radio label="1">开放</el-radio>
          <el-radio label="0">关闭</el-radio>
        </el-radio-group>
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
import { addSchedule, editSchedule, findSchedule } from '@/api/activity/venue.js';
import { $modal } from '@/plugin/modal.js';

const props = defineProps({
  venueList: { type: Array, default: () => [] }
});

const emit = defineEmits(['refresh', 'close']);
const { proxy } = getCurrentInstance();
const visible = ref(false);
const title = ref('');
const submitLoading = ref(false);
const formRef = ref();

const form = reactive({
  id: null,
  venueId: null,
  name: null,
  scheduleDate: null,
  startTime: null,
  endTime: null,
  maxCount: null,
  status: '1',
  remark: null
});

const rules = {
  venueId: [{ required: true, message: '场地不能为空', trigger: 'change' }],
  name: [{ required: true, message: '排期名称不能为空', trigger: 'blur' }],
  scheduleDate: [{ required: true, message: '预约日期不能为空', trigger: 'change' }],
  startTime: [{ required: true, message: '开始时间不能为空', trigger: 'change' }],
  endTime: [{ required: true, message: '结束时间不能为空', trigger: 'change' }],
  maxCount: [{ required: true, message: '最大预约人数不能为空', trigger: 'blur' }]
};

function init(id) {
  visible.value = true;
  if (id) {
    title.value = '修改排期';
    findSchedule(id).then((res) => {
      Object.assign(form, res.data);
    });
  } else {
    title.value = '新增排期';
    Object.assign(form, {
      id: null,
      venueId: null,
      name: null,
      scheduleDate: null,
      startTime: null,
      endTime: null,
      maxCount: null,
      status: '1',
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
    const action = form.id ? editSchedule(form) : addSchedule(form);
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
