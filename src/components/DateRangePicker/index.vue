<template>
  <div class="date-range-picker">
    <el-date-picker
      v-model="dateRange"
      :disabled="props.disabled"
      :format="props.format || formatDefaultMap[type]"
      :type="type"
      :disabled-date="disabledDate"
      :clearable="clearable"
      :default-time="attrs.defaultTime"
      end-placeholder="结束日期"
      range-separator="-"
      start-placeholder="开始日期"
      @visible-change="emit('visible-change', dateRange)"
      @change="emit('change', [startTime, endTime])"
    />
    <!-- 让 resetFields 方法生效 -->
    <el-form-item :prop="props.startTimeAlias" style="display: none" />
    <el-form-item :prop="props.endTimeAlias" style="display: none" />
  </div>
</template>

<script setup>
import { $moment } from '@/plugin/tool.js';

defineOptions({ name: 'DateRangePicker' });
const props = defineProps({
  startTime: { type: [String, null], default: '', required: true },
  endTime: { type: [String, null], default: '', required: true },
  startTimeAlias: { type: String, default: 'startTime' },
  endTimeAlias: { type: String, default: 'endTime' },
  disabled: { type: Boolean, default: false },
  type: { type: String, default: 'daterange' },
  disabledDate: { type: Function, default: () => false },
  clearable: { type: Boolean, default: true },
  format: { type: String, default: '' }
});
const emit = defineEmits(['update:startTime', 'update:endTime', 'visible-change', 'change']);
const attrs = useAttrs();
const formatDefaultMap = {
  daterange: 'YYYY-MM-DD',
  datetimerange: 'YYYY-MM-DD HH:mm:ss'
};

const dateRange = computed({
  get() {
    const _startTime = !props.startTime ? null : formatStartDate(props.startTime);
    const _endTime = !props.endTime ? null : formatEndDate(props.endTime);

    if (_startTime !== props.startTime || _endTime !== props.endTime) {
      emit('update:startTime', _startTime || '');
      emit('update:endTime', _endTime || '');
    }

    return !_startTime && !_endTime ? null : [_startTime, _endTime];
  },
  set(newVal) {
    let _startTime = '';
    let _endTime = '';
    if (newVal instanceof Array && !!newVal[0] && !!newVal[1]) {
      _startTime = formatStartDate(newVal[0]);
      _endTime = formatEndDate(newVal[1]);
    }

    emit('update:startTime', _startTime);
    emit('update:endTime', _endTime);
    return !_startTime && !_endTime ? null : [_startTime, _endTime];
  }
});

function formatStartDate(date) {
  if (!date) return '';
  return props.type === 'daterange'
    ? $moment(date).format('YYYY-MM-DD 00:00:00')
    : $moment(date).format('YYYY-MM-DD HH:mm:ss');
}

function formatEndDate(date) {
  if (!date) return '';
  return props.type === 'daterange'
    ? $moment(date).format('YYYY-MM-DD 23:59:59')
    : $moment(date).format('YYYY-MM-DD HH:mm:ss');
}
</script>
