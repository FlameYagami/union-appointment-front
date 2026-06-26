<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>场地详情</span>
          <el-button type="primary" @click="handleGoBack">返回</el-button>
        </div>
      </template>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="场地名称">{{ form.name }}</el-descriptions-item>
        <el-descriptions-item label="场地类型">{{ form.venueTypeName }}</el-descriptions-item>
        <el-descriptions-item label="位置/地址">{{ form.location }}</el-descriptions-item>
        <el-descriptions-item label="最大容纳人数">{{ form.maxCapacity }}</el-descriptions-item>
        <el-descriptions-item label="联系人和联系方式">{{ form.contact }}</el-descriptions-item>
        <el-descriptions-item label="需要审批">{{ form.requireApprovalName }}</el-descriptions-item>
        <el-descriptions-item label="排序号">{{ form.orderNum }}</el-descriptions-item>
        <el-descriptions-item :span="2" label="场地描述">{{ form.description }}</el-descriptions-item>
        <el-descriptions-item :span="2" label="备注">{{ form.remark }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ form.createTime }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ form.updateTime }}</el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<script setup>
import { findVenue } from '@/api/activity/venue.js';

const route = useRoute();
const router = useRouter();

const form = ref({});

function handleGoBack() {
  router.back();
}

findVenue(route.query.id).then((res) => {
  form.value = res.data;
});
</script>
