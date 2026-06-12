<template>
  <div class="api-config">
    <QueryForm :form-model="queryParams" @query-handler="handleQuery">
      <el-form-item label="请求路径" prop="url">
        <el-input v-model.trim="queryParams.url" clearable placeholder="请输入请求路径" @keyup.enter="handleQuery" />
      </el-form-item>
    </QueryForm>

    <CustomTable v-loading="loading" :columns="tagColumns" :data="dataList" hide-operate-col>
      <template #column-expand="{ row }">
        <CustomTable
          :ref="(el) => (apiTableRefs[row.id] = el)"
          :columns="apiColumns"
          :data="row.children"
          :selection-handler="(s) => selectionHandler(s, row)"
          hide-operate-col
          row-key="id"
          selection
        />
      </template>
    </CustomTable>
  </div>
</template>

<script setup>
import { getApiDocs } from '@/api/tool/gen-code.js';
import { $modal } from '@/plugin/modal.js';
import { InjectKeySwitchTab } from '@/views/tool/gen/components/generation-code.js';
import { handleApiDoc } from '@/views/tool/gen/components/utils.js';

defineOptions({ name: 'ApiConfig' });

const switchTab = inject(InjectKeySwitchTab);
const route = useRoute();

const UrlKeyReg = new RegExp(/(?<=\/api\/)[a-z-]+/, 'g');

const dataList = ref([]);
const rawData = ref([]);
const selected = ref({});
const loading = ref(false);
const apiTableRefs = ref({});

// 列显隐信息
const tagColumns = ref([{ label: `标签名`, prop: 'tag' }]);
const queryParams = ref({
  url: route.query.name.replace(/_/g, '-')
});
const apiColumns = ref([
  { label: `请求说明`, prop: 'apiComment', align: 'left', minWidth: 120 },
  { label: `请求路径`, prop: 'url', align: 'left', minWidth: 120 },
  { label: `请求方法`, prop: 'method', align: 'left', minWidth: 100 },
  {
    label: `权限`,
    prop: 'permissions',
    align: 'left',
    minWidth: 120,
    format: (row) => (!row.permissions ? '-' : row.permissions)
  }
]);

/** 查询列表 */
function getList() {
  loading.value = true;
  getApiDocs()
    .then((res) => {
      rawData.value = handleApiDoc(res.data, UrlKeyReg);
      loading.value = false;
    })
    .then(() => {
      handleQuery();
    });
}

function handleQuery() {
  dataList.value = rawData.value.filter((item) => {
    return item.url.indexOf(queryParams.value.url) > -1;
  });
}

function generation(genDir) {
  return new Promise((resolve, reject) => {
    const data = { api: [] };
    for (const key in selected.value) {
      data.api.push(...selected.value[key]);
    }
    if (!data.api?.length) {
      $modal.msgError('请勾选api接口');
      switchTab('api');
      return;
    }
    resolve({
      api: [
        {
          ...data,
          config: { dir: genDir }
        }
      ]
    });
  });
}

function selectionHandler(selection, row) {
  selected.value[row.id] = selection;
}

function setQueryParams(val) {
  Object.assign(queryParams.value, val);
}

onMounted(() => {
  getList();
});

defineExpose({
  generation,
  setQueryParams
});
</script>
<style lang="scss" scoped>
@use 'sass:math';

:deep(.el-table__expanded-cell) {
  padding: $base-gap-lg math.div($base-gap-lg, 2);
}
</style>
