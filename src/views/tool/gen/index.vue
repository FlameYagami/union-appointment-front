<template>
  <div class="app-container">
    <QueryForm v-show="showSearch" :form-model="queryParams" @query-handler="handleQuery">
      <el-form-item label="	表名" prop="tableName">
        <el-input v-model.trim="queryParams.tableName" clearable placeholder="请输入表名" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="表描述" prop="tableComment">
        <el-input
          v-model.trim="queryParams.tableComment"
          clearable
          placeholder="请输入表描述"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
    </QueryForm>

    <div class="app-container__content">
      <TableToolbar v-model:columns="columns" v-model:show-search="showSearch" @queryTable="getList" />

      <CustomTable
        v-loading="loading"
        :columns="columns"
        :data="dataList"
        :query-params="queryParams"
        operate-col-width="55"
      >
        <template #operate-col="{ row }">
          <ct-table-operate-button text="编辑" icon="Edit" @click="handleEdit([row.tableName])" />
        </template>
      </CustomTable>
    </div>
  </div>
</template>

<script setup>
import { getGenCodeListTable } from '@/api/tool/gen-code.js';

defineOptions({ name: 'ToolGenPage' });

const router = useRouter();

const dataList = ref([]);
const loading = ref(true);
const showSearch = ref(true);
const selected = ref([]);

// 列显隐信息
const columns = ref([
  { label: `表名`, prop: 'tableName' },
  { label: `表描述`, prop: 'tableComment' },
  { label: `创建时间`, prop: 'createTime' },
  { label: `修改时间`, prop: 'updateTime' }
]);

const queryParams = ref({
  tableName: undefined,
  tableComment: undefined
});

/** 查询列表 */
function getList() {
  loading.value = true;
  getGenCodeListTable(queryParams.value).then((res) => {
    loading.value = false;
    dataList.value = res.data;
  });
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 编辑按钮操作 */
function handleEdit(row) {
  router.push({
    name: 'ToolGenInfo',
    query: { name: row.join(',') }
  });
}

onMounted(() => {
  getList();
});
</script>
