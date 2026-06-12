<template>
  <el-form ref="formRef" :disabled="isInfo" :model="formModel" :rules="formRules" :label-width="80">
    <form-card>
      <el-form-item class="alone-row" label="公告标题" prop="noticeTitle">
        <el-input v-model.trim="formModel.noticeTitle" :maxlength="64" placeholder="请输入公告标题" show-word-limit />
      </el-form-item>
      <el-form-item label="有效时间" class="alone-row">
        <DateRangePicker
          v-model:end-time="formModel.noticeEndTime"
          v-model:start-time="formModel.noticeStartTime"
          end-time-alias="noticeEndTime"
          start-time-alias="noticeStartTime"
          type="datetimerange"
        />
      </el-form-item>
      <el-form-item label="公告类型" prop="noticeType">
        <el-select v-model="formModel.noticeType" placeholder="请选择" filterable>
          <el-option v-for="dict in notice_type" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="公告范围" prop="noticeScope">
        <el-select v-model="formModel.noticeScope" @change="noticeScopeChange($event, '')">
          <el-option
            v-for="(item, index) in notice_scope"
            :key="item.value"
            v-hasPermi="[scope[index]]"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="公告地区" prop="deptId">
        <el-tree-select
          v-model="formModel.deptId"
          :data="deptOptions"
          :props="{ value: 'id', label: 'name', children: 'children', disabled: 'disabled' }"
          check-strictly
          filterable
          placeholder="请选择公告地区"
          value-key="id"
        />
      </el-form-item>
      <el-form-item label="状态" prop="dataStatus">
        <el-radio-group v-model="formModel.dataStatus">
          <el-radio v-for="item in data_status" :key="item.value" :label="item.label" :value="item.value" />
        </el-radio-group>
      </el-form-item>
      <el-form-item label="是否置顶" prop="noticeTop">
        <el-radio-group v-model="formModel.noticeTop">
          <el-radio v-for="item in yes_or_no" :key="item.value" :label="item.label" :value="item.value" />
        </el-radio-group>
      </el-form-item>
      <el-form-item class="alone-row label-top" label="内容" prop="noticeContent">
        <tiny-mce-editor
          v-model="formModel.noticeContent"
          v-model:img-list="sysFiles"
          :api-upload-image="uploadNotice"
          :disabled="isInfo"
        />
      </el-form-item>
    </form-card>
  </el-form>
</template>

<script setup>
import { getDeptLabel, getDeptLabelALL, getNotice, uploadNotice } from '@/api/system/notice.js';
import { $lodash } from '@/plugin/tool.js';
import { useDict } from '@/utils/dict/index.js';
import { deduplication } from '@/utils/index.js';

defineOptions({ name: 'NoticeDetail' });

const props = defineProps({
  isInfo: { type: Boolean, default: false }
});

const { data_status, notice_type, yes_or_no, notice_scope } = useDict(
  'data_status',
  'notice_type',
  'yes_or_no',
  'notice_scope'
);

// 公告范围权限
const scope = ref(['server:sys-notice:all-dept', 'server:sys-notice:child-dept', 'server:sys-notice:child-dept']);

const formRef = ref(null);
const formModel = ref({
  id: undefined,
  noticeTitle: undefined,
  noticeType: undefined,
  noticeContent: undefined,
  dataStatus: '1',
  noticeTop: '0',
  noticeStartTime: '',
  noticeEndTime: ''
});
const formRules = ref({
  noticeTitle: [{ required: true, message: '公告标题不能为空', trigger: 'blur' }],
  noticeType: [{ required: true, message: '公告类型不能为空', trigger: 'change' }],
  dataStatus: [{ required: true, message: '状态不能为空', trigger: 'change' }],
  noticeTop: [{ required: true, message: '是否置顶不能为空', trigger: 'change' }],
  noticeScope: [{ required: true, message: '权限范围不能为空', trigger: 'change' }],
  noticeStartTime: [{ required: true, message: '有效时间不能为空', trigger: ['change', 'blur'] }],
  noticeEndTime: [{ required: true, message: '有效时间不能为空', trigger: ['change', 'blur'] }],
  noticeContent: [{ required: true, message: '内容不能为空', trigger: 'blur' }],
  deptId: [{ required: true, message: '公告地区不能为空', trigger: 'change' }]
});
const deptOptions = ref([]);
const sysFiles = ref([]);

function noticeScopeChange(e, deptId) {
  deptOptions.value = [];
  formModel.value.deptId = deptId;
  if (e === '1') {
    getDeptLabelALL().then((res) => {
      deptOptions.value = res.data;
    });
  } else {
    getDeptLabel().then((res) => {
      deptOptions.value = res.data;
    });
  }
}

function getDetail(id) {
  return getNotice({ id: id }).then((res) => {
    formModel.value = res.data;
    noticeScopeChange(res.data.noticeScope, res.data.deptId);
  });
}

function validate() {
  return formRef.value.validate().then(() => {
    const data = $lodash.cloneDeep(formModel.value);
    data.imageFids = deduplication(unref(sysFiles).map((item) => item.id));
    return data;
  });
}

defineExpose({
  getDetail,
  validate
});
</script>
