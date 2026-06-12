<template>
  <div class="app-container">
    <QueryForm v-show="showSearch" :form-model="queryParams" @query-handler="handleQuery">
      <el-form-item label="字典名称" prop="dictName">
        <el-input
          v-model.trim="queryParams.dictName"
          clearable
          placeholder="请输入字典名称"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="字典编码" prop="dictCode">
        <el-input
          v-model.trim="queryParams.dictCode"
          clearable
          placeholder="请输入字典编码"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="创建时间">
        <DateRangePicker v-model:end-time="queryParams.endTime" v-model:start-time="queryParams.startTime" />
      </el-form-item>
    </QueryForm>

    <div class="app-container__content">
      <TableToolbar v-model:columns="columns" v-model:show-search="showSearch" @queryTable="getList">
        <template #toolbar-start>
          <el-button v-hasPermi="['server:sys-dict:add']" icon="Plus" plain type="primary" @click="handleAdd"
            >新增
          </el-button>
          <el-button
            v-hasPermi="['server:sys-dict:delete']"
            :disabled="selected.length === 0"
            icon="Delete"
            plain
            type="danger"
            @click="handleDelete"
            >删除
          </el-button>

          <ImportTable
            v-hasPermi="['server:sys-dict:export']"
            :import-api="sysDictImport"
            data-name="字典信息"
            import-dialog-title="导入字典"
            @import-success="getList"
            show-download
            @download-template="downloadTemplate"
          />

          <el-button v-hasPermi="['server:sys-dict:export']" icon="Download" plain type="warning" @click="handleExport"
            >导出
          </el-button>
          <el-button
            v-hasPermi="['server:sys-dict:refresh-cache']"
            icon="Refresh"
            plain
            type="danger"
            @click="handleRefreshCache"
            >刷新缓存
          </el-button>
        </template>
      </TableToolbar>

      <CustomTable v-model:selected-rows="selected" v-loading="loading" :columns="columns" :data="dataList">
        <template #operate-col="{ row }">
          <ct-table-operate-button
            v-hasPermi="['server:sys-dict:edit']"
            text="修改"
            icon="Edit"
            @click="handleUpdate(row)"
          />
          <ct-table-operate-button
            v-hasPermi="['server:sys-dict:delete']"
            text="删除"
            icon="Delete"
            @click="handleDelete(row)"
          />
        </template>
      </CustomTable>

      <pagination
        v-show="total > 0"
        v-model:limit="queryParams.pageSize"
        v-model:page="queryParams.pageNum"
        :total="total"
        @pagination="getList"
      />
    </div>

    <custom-dialog ref="dictDetailDialogRef" :before-close="reset" width="800">
      <el-form ref="formRef" :model="formModel" :rules="formRules" :label-width="80">
        <form-card>
          <el-form-item label="字典名称" prop="dictName">
            <el-input
              v-model.trim="formModel.dictName"
              :maxlength="32"
              placeholder="请输入字典名称"
              show-word-limit
              clearable
            />
          </el-form-item>
          <el-form-item label="字典编码" prop="dictCode">
            <el-input
              v-model.trim="formModel.dictCode"
              :maxlength="64"
              placeholder="请输入字典编码"
              show-word-limit
              clearable
            />
          </el-form-item>
          <el-form-item class="alone-row" label="备注" prop="remark">
            <el-input
              v-model.trim="formModel.remark"
              :autosize="{ minRows: 2, maxRows: 5 }"
              :maxlength="255"
              placeholder="请输入备注"
              type="textarea"
              show-word-limit
              clearable
            />
          </el-form-item>
        </form-card>
      </el-form>
    </custom-dialog>
  </div>
</template>

<script setup>
import {
  addType,
  apiSysDictExport,
  delType,
  getType,
  listType,
  sysDictImport,
  sysDictRefreshCache,
  updateType
} from '@/api/system/dict/type.js';
import { $download } from '@/plugin/download.js';
import { $modal } from '@/plugin/modal.js';
import useDictStore from '@/store/modules/dict.js';

defineOptions({ name: 'SystemDictPage' });
const router = useRouter();

const dataList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);
const selected = ref([]);
const dictDetailDialogRef = ref(null);
const formRef = ref(null);

const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  dictName: undefined,
  dictCode: undefined,
  status: undefined
});

const formModel = ref({
  dictName: '',
  dictCode: '',
  remark: ''
});

const formRules = ref({
  dictName: [{ required: true, message: '字典名称不能为空', trigger: 'blur' }],
  dictCode: [{ required: true, message: '字典编码不能为空', trigger: 'blur' }]
});

const columns = ref([
  { label: '字典名称', prop: 'dictName' },
  { label: '字典编码', prop: 'dictCode', clickHandler: handleView },
  { label: '备注', prop: 'remark' },
  { label: '创建时间', prop: 'createTime', width: 180 }
]);

/** 查询字典编码列表 */
function getList() {
  loading.value = true;
  listType(queryParams.value)
    .then((response) => {
      dataList.value = response.data;
      total.value = response.total;
      loading.value = false;
    })
    .catch((e) => {
      loading.value = false;
    });
}

function handleView({ row }) {
  router.push({
    name: 'SystemDictData',
    query: {
      id: row.id,
      name: row.dictName,
      code: row.dictCode
    }
  });
}
/** 表单重置 */
function reset(done) {
  formModel.value = {
    dictName: undefined,
    dictCode: undefined,
    remark: undefined
  };
  formRef.value.clearValidate();
  done();
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 下载模板操作 */
function downloadTemplate() {
  $download.saveAs('/template/' + encodeURIComponent('字典导入') + '.xlsx', '字典导入.xlsx');
}

/** 新增按钮操作 */
function handleAdd() {
  dictDetailDialogRef.value.dialogVisible({
    title: '添加字典编码',
    confirm: (done) => {
      formRef.value.validate().then(() => {
        addType(formModel.value).then(() => {
          $modal.msgSuccess('新增成功');
          getList();
          done();
        });
      });
    }
  });
}

/** 修改按钮操作 */
function handleUpdate(row) {
  dictDetailDialogRef.value.dialogVisible({
    title: '修改字典编码',
    loadData: async () => {
      await getType({ id: row.id }).then((res) => {
        formModel.value = res.data;
      });
    },
    confirm: (done) => {
      formRef.value.validate().then(() => {
        updateType(formModel.value).then((response) => {
          $modal.msgSuccess('修改成功');
          getList();
          done();
        });
      });
    }
  });
}

/** 删除按钮操作 */
function handleDelete(row) {
  const dictCodes = row.dictCode ? [row.dictCode] : selected.value.map((item) => item.dictCode);
  $modal
    .confirm(`是否确认删除字典编号为[${dictCodes}]的字典？`)
    .then(() => delType(dictCodes))
    .then(() => {
      getList();
      $modal.msgSuccess('删除成功');
    })
    .catch(() => {});
}

/** 导出按钮操作 */
function handleExport() {
  const filename = '字典管理';
  $modal
    .confirm(`是否确认导出[${filename}]表格?`)
    .then(() => {
      $download.file(apiSysDictExport, { ...unref(queryParams) }, `${filename}_{DATETIME}.xlsx`);
    })
    .catch((err) => {
      console.error(err);
    });
}

/** 刷新缓存按钮操作 */
function handleRefreshCache() {
  sysDictRefreshCache().then(() => {
    $modal.msgSuccess('刷新成功');
    useDictStore().cleanDict();
  });
}

onActivated(() => {
  getList();
});
</script>
