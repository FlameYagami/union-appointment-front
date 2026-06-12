<template>
  <system-notice-table>
    <template #query-form="{ queryParams, handleQuery }">
      <QueryForm :form-model="queryParams" @query-handler="handleQuery">
        <el-form-item label="公告标题" prop="noticeTitle">
          <el-input
            v-model.trim="queryParams.noticeTitle"
            clearable
            placeholder="请输入公告标题"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="类型" prop="noticeType">
          <el-select v-model="queryParams.noticeType" clearable placeholder="公告类型">
            <el-option v-for="dict in notice_type" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>
      </QueryForm>
    </template>
  </system-notice-table>
</template>

<script setup>
import { useDict } from '@/utils/dict/index.js';
import SystemNoticeTable from '@/views/system/notice/components/SystemNoticeTable.vue';

defineOptions({ name: 'SystemNoticeUserNotice' });

const { notice_type } = useDict('notice_type');
</script>
