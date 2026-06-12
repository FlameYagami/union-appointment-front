<template>
  <div class="app-container">
    <p class="head-title">{{ route.meta.title }} - {{ route.query.name }}</p>
    <QueryForm v-show="showSearch" :form-model="queryParams" @query-handler="handleQuery">
      <el-form-item label="字典标签" prop="dictLabel">
        <el-input
          v-model.trim="queryParams.dictLabel"
          clearable
          placeholder="请输入字典标签"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="字典值" prop="dictValue">
        <el-input
          v-model.trim="queryParams.dictValue"
          clearable
          placeholder="请输入字典值"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
    </QueryForm>

    <div class="app-container__content">
      <TableToolbar v-model:show-search="showSearch" @queryTable="getList">
        <template #toolbar-start>
          <el-button v-hasPermi="['server:sys-dict-data:add']" icon="Plus" plain type="primary" @click="handleAdd"
            >新增
          </el-button>
          <el-button
            v-hasPermi="['server:sys-dict-data:delete']"
            :disabled="!checkedRows.length"
            icon="Delete"
            plain
            type="danger"
            @click="handleDelete"
            >删除
          </el-button>
          <el-button
            v-hasPermi="['server:sys-dict-data:export']"
            icon="Download"
            plain
            type="warning"
            @click="handleExport"
            >导出
          </el-button>
          <el-button icon="Close" plain type="info" @click="handleClose">关闭</el-button>
        </template>
      </TableToolbar>

      <custom-table
        v-model:selected-rows="checkedRows"
        v-loading="loading"
        :columns="columns"
        :data="dataList"
        hide-serial-number
        operate-col-width="100"
      >
        <template #dataStatus="{ row }">
          <EasySwitch
            v-model="row.dataStatus"
            :active-tip="`是否启用[${row.dictLabel}]字典项`"
            :inactive-tip="`是否禁用[${row.dictLabel}]字典项`"
            :query-api="dictStatusChange"
            :query-param="{ id: row.id, dataStatus: row.dataStatus }"
          />
        </template>
        <template #dictLabel="{ row }">
          <dict-tag :label="row.dictLabel" :color-type="row.colorType" />
        </template>
        <template #operate-col="{ row }">
          <ct-table-operate-button
            v-hasPermi="['server:sys-dict-data:edit']"
            text="修改"
            icon="Edit"
            @click="handleUpdate(row)"
          />
          <ct-table-operate-button
            v-hasPermi="['server:sys-dict-data:delete']"
            text="删除"
            icon="Delete"
            @click="handleDelete(row)"
          />
        </template>
      </custom-table>

      <pagination
        v-show="total > 0"
        v-model:limit="queryParams.pageSize"
        v-model:page="queryParams.pageNum"
        :total="total"
        @pagination="getList"
      />
    </div>

    <custom-dialog ref="customDialogRef" width="800">
      <el-form ref="formRef" :model="formModel" :rules="formRules" :label-width="80">
        <form-card>
          <el-form-item label="字典标签" prop="dictLabel">
            <el-input
              v-model.trim="formModel.dictLabel"
              :maxlength="32"
              placeholder="请输入字典标签"
              show-word-limit
              clearable
            />
          </el-form-item>
          <el-form-item label="字典值" prop="dictValue">
            <el-input
              v-model.trim="formModel.dictValue"
              :maxlength="32"
              placeholder="请输入字典值"
              show-word-limit
              clearable
            />
          </el-form-item>
          <el-form-item label="字典样式" prop="colorType">
            <el-select v-model="formModel.colorType" filterable>
              <el-option
                v-for="item in colorTypeOptions"
                :key="item.value"
                :label="`${item.label}(${item.value})`"
                :value="item.value"
              >
                <template #default>
                  <p style="display: flex">
                    <dict-tag :color-type="item.value" style="margin-right: 15px" label="字典标签" />
                    {{ item.label }} -- {{ item.value }}
                  </p>
                </template>
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="字典排序" prop="dictOrder">
            <ct-input-number v-model="formModel.dictOrder" :min="1" controls />
          </el-form-item>
          <el-form-item label="状态" prop="dataStatus">
            <el-radio-group v-model="formModel.dataStatus">
              <el-radio v-for="item in data_status" :key="item.value" :label="item.label" :value="item.value" />
            </el-radio-group>
          </el-form-item>
        </form-card>
      </el-form>
    </custom-dialog>
  </div>
</template>

<script setup>
import {
  addData,
  apiSysDictDataExport,
  delData,
  dictStatusChange,
  getData,
  listData,
  updateData
} from '@/api/system/dict/data.js';
import { getDictColorOptions } from '@/components/DictTag/dict-tag.config.js';
import { $download } from '@/plugin/download.js';
import { $modal } from '@/plugin/modal.js';
import useDictStore from '@/store/modules/dict.js';
import useTabsStore from '@/store/modules/tabs.js';
import { useDict } from '@/utils/dict/index.js';

defineOptions({ name: 'SystemDictData' });
const { proxy } = getCurrentInstance();
const { delVisitedRoute } = useTabsStore();

const route = useRoute();

const { data_status } = useDict('data_status', route.query.code);
const dataList = ref([]);
const checkedRows = ref([]);

const loading = ref(true);
const showSearch = ref(true);
const total = ref(0);

const customDialogRef = ref(null);
const formRef = ref(null);
const formModel = ref({});
const formRules = ref({
  dictLabel: [{ required: true, message: '字典标签不能为空', trigger: 'blur' }],
  dictValue: [{ required: true, message: '字典值不能为空', trigger: 'blur' }],
  dictOrder: [{ required: true, message: '字典排序不能为空', trigger: 'blur' }]
});
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  dictLabel: undefined,
  dictCode: undefined,
  dataStatus: undefined
});

const columns = ref([
  { label: '字典编码', prop: 'dictCode', minWidth: 120 },
  { label: '字典标签', prop: 'dictLabel', minWidth: 120 },
  { label: '字典值', prop: 'dictValue', minWidth: 120 },
  { label: '字典排序', prop: 'dictOrder', minWidth: 120 },
  { label: '字典状态', prop: 'dataStatus', minWidth: 120 }
]);
// 数据标签回显样式
const colorTypeOptions = getDictColorOptions();

/** 查询字典数据列表 */
function getList() {
  loading.value = true;
  listData(queryParams.value).then((res) => {
    dataList.value = res.data;
    total.value = res.total;
    loading.value = false;
  });
}

/** 表单重置 */
function reset() {
  formModel.value = {
    dictCode: undefined,
    dictLabel: undefined,
    dictValue: undefined,
    dictCss: undefined,
    colorType: 'default',
    dictOrder: 10,
    dataStatus: '1'
  };
  formRef.value.resetFields();
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 返回按钮操作 */
function handleClose() {
  delVisitedRoute({ to: { name: 'SystemDictPage' } });
}

/** 新增按钮操作 */
function handleAdd() {
  customDialogRef.value.dialogVisible({
    title: '添加字典数据',
    loadData: async () => {
      reset();
      formModel.value.dictCode = queryParams.value.dictCode;
      formModel.value.dictOrder = (total.value + 1) * 10;
    },
    confirm: (done) => {
      formRef.value.validate((valid) => {
        if (valid) {
          addData(formModel.value).then(() => {
            useDictStore().removeDict(queryParams.value.dictCode);
            $modal.msgSuccess('新增成功');
            getList();
            done();
          });
        }
      });
    }
  });
}

/** 修改按钮操作 */
function handleUpdate(row) {
  customDialogRef.value.dialogVisible({
    title: '修改字典数据',
    loadData: () => {
      return getData({ id: row.id }).then((res) => {
        formModel.value = res.data;
      });
    },
    confirm: (done) => {
      formRef.value.validate((valid) => {
        if (valid) {
          updateData(formModel.value).then(() => {
            useDictStore().removeDict(queryParams.value.dictCode);
            $modal.msgSuccess('修改成功');
            getList();
            done();
          });
        }
      });
    }
  });
}

/** 删除按钮操作 */
function handleDelete(row) {
  const Code = row.dictCode || checkedRows.value[0].dictCode;
  const idList = row.id ? [row.id] : checkedRows.value.map((item) => item.id);
  const text = row.id ? `[${row.dictLabel}]` : '所选的';
  $modal
    .confirm(`是否确认删除${text}字典项？`)
    .then(function () {
      return delData({
        dictCode: Code,
        idList: idList
      });
    })
    .then(() => {
      getList();
      $modal.msgSuccess('删除成功');
      useDictStore().removeDict(queryParams.value.dictCode);
    })
    .catch(() => {});
}

/** 导出按钮操作 */
function handleExport() {
  const filename = `${route.query.code}的字典项`;
  $modal
    .confirm(`是否确认导出[${filename}]表格?`)
    .then(() => {
      $download.file(apiSysDictDataExport, { ...unref(queryParams) }, `${filename}_{DATETIME}.xlsx`);
    })
    .catch((err) => {
      console.error(err);
    });
}

onActivated(() => {
  queryParams.value.dictCode = route.query.code;
  getList();
});
</script>
