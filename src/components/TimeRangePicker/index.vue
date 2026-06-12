<template>
  <div class="time-range-picker">
    <!-- 让 resetFields 方法生效 -->
    <el-form-item :prop="props.startTimeAlias" class="hide-item" label-width="0">
      <el-form-item :prop="props.endTimeAlias" class="hide-item" label-width="0">
        <el-time-picker
          ref="datePickerRef"
          v-model="timeRange"
          :disabled="props.disabled"
          :end-placeholder="endPlaceholder"
          :range-separator="rangeSeparator"
          :start-placeholder="startPlaceholder"
          :disabled-hours="disabledHours"
          :disabled-minutes="disabledMinutes"
          :disabled-seconds="disabledSeconds"
          :value-format="valueFormat"
          :format="format"
          :clearable="false"
          @change="timeRangeChange"
          is-range
        />
      </el-form-item>
    </el-form-item>
  </div>
</template>

<script setup>
defineOptions({ name: 'TimeRangePicker' });

const props = defineProps({
  startTimeAlias: {
    type: String,
    default: 'startTime'
  },
  endTimeAlias: {
    type: String,
    default: 'endTime'
  },
  startPlaceholder: {
    type: String,
    default: '开始时间'
  },
  endPlaceholder: {
    type: String,
    default: '结束时间'
  },
  rangeSeparator: {
    type: String,
    default: '-'
  },
  disabled: {
    type: Boolean,
    default: false
  },
  format: {
    type: String,
    default: 'HH:mm:ss'
  },
  valueFormat: {
    type: String,
    default: 'HH:mm:ss'
  },
  disabledHours: {
    type: Function,
    default: () => []
  },
  disabledMinutes: {
    type: Function,
    default: () => []
  },
  disabledSeconds: {
    type: Function,
    default: () => []
  }
});

const startTime = defineModel('startTime', { type: String, required: true });
const endTime = defineModel('endTime', { type: String, required: true });
const timeRange = ref(null);
const timeRangeChange = (val) => {
  if (val instanceof Array) {
    startTime.value = val[0] + ':00';
    endTime.value = val[1] + ':59';
  } else {
    startTime.value = '';
    endTime.value = '';
  }
};

watch(
  () => [startTime.value, endTime.value],
  (newVal) => {
    nextTick(() => {
      if (newVal[0] && newVal[1]) {
        timeRange.value = [newVal[0], newVal[1]];
      } else {
        timeRange.value = [];
      }
    });
  },
  {
    immediate: true
  }
);
</script>

<style scoped lang="scss">
.time-range-picker {
  .el-form-item {
    margin: 0;
  }
}
</style>
