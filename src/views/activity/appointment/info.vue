<template>
  <el-dialog v-model="visible" title="预约详情" width="600px" append-to-body @close="handleClose">
    <el-descriptions :column="2" border>
      <el-descriptions-item label="预约人">{{ form.userName }}</el-descriptions-item>
      <el-descriptions-item label="场地">{{ form.venueName }}</el-descriptions-item>
      <el-descriptions-item label="类型">{{ form.venueTypeName }}</el-descriptions-item>
      <el-descriptions-item label="预约日期">{{ form.appointmentDate }}</el-descriptions-item>
      <el-descriptions-item label="时间段">{{ form.timeSlot }}</el-descriptions-item>
      <el-descriptions-item label="预约人数">{{ form.personCount }}</el-descriptions-item>
      <el-descriptions-item label="联系电话">{{ form.phone }}</el-descriptions-item>
      <el-descriptions-item label="状态">
        <el-tag>{{ form.statusName }}</el-tag>
      </el-descriptions-item>
      <el-descriptions-item :span="2" label="备注">{{ form.remark }}</el-descriptions-item>
      <el-descriptions-item label="审批时间">{{ form.approveTime }}</el-descriptions-item>
      <el-descriptions-item :span="2" label="审批备注">{{ form.approveRemark }}</el-descriptions-item>
      <el-descriptions-item label="创建时间">{{ form.createTime }}</el-descriptions-item>
      <el-descriptions-item label="更新时间">{{ form.updateTime }}</el-descriptions-item>
    </el-descriptions>
    <template #footer>
      <el-button @click="handleClose">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { findAppointment } from '@/api/activity/venue.js';

const props = defineProps({
  venueList: {
    type: Array,
    default: () => []
  },
  venueTypeList: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(['close']);

const visible = ref(false);
const form = ref({});

function getVenue(venueId) {
  return props.venueList.find((item) => String(item.id) === String(venueId));
}

function getVenueTypeName(venueType) {
  const dict = props.venueTypeList.find((item) => String(item.value) === String(venueType));
  return dict?.label || venueType || '';
}

function fillVenueData(data) {
  const venue = getVenue(data.venueId);
  const venueType = data.venueType || venue?.venueType;
  return {
    ...data,
    venueName: data.venueName || venue?.name || '',
    venueType,
    venueTypeName: data.venueTypeName || getVenueTypeName(venueType)
  };
}

function init(id) {
  visible.value = true;
  findAppointment(id).then((res) => {
    form.value = fillVenueData(res.data || {});
  });
}

function handleClose() {
  visible.value = false;
  emit('close');
}

defineExpose({ init });
</script>
