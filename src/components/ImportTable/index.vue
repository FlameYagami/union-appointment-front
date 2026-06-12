<template>
  <div class="import-table">
    <el-button v-if="!showDownload" icon="Upload" plain type="info" @click="importDialogRef?.dialogVisible"
      >导入
    </el-button>
    <el-dropdown v-else @command="handleCommand">
      <el-button icon="Upload" plain type="info">导入</el-button>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item command="download" icon="Download"> 下载模板</el-dropdown-item>
          <el-dropdown-item command="import" icon="Upload"> 导入数据</el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>

    <!-- 导入对话框 -->
    <CustomDialog ref="importDialogRef" hide-confirm :title="importDialogTitle" width="400px">
      <file-upload
        ref="fileUploadRef"
        :file-type="['xls', 'xlsx']"
        :upload-handler="handleUpload"
        :limit="1"
        :show-list="true"
        :file-size="fileSize"
        drag
      >
        <template #default>
          <el-icon class="el-icon--upload">
            <upload-filled />
          </el-icon>
          <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        </template>
      </file-upload>
    </CustomDialog>

    <CustomDialog ref="importErrorDialogRef" title="导入错误列表" hide-confirm>
      <CustomTable
        :id="importErrorTableId"
        :columns="errorColumns"
        :data="fileTableData"
        hide-operate-col
        hide-serial-number
      />
      <template #footer-btn-start>
        <el-button @click="exportError">导出</el-button>
      </template>
    </CustomDialog>
  </div>
</template>

<script setup>
import { $modal } from '@/plugin/modal.js';
import { $moment } from '@/plugin/tool.js';
import { tableToExcel } from '@/utils/index.js';

defineOptions({ name: 'ImportTable' });

const props = defineProps({
  dataName: { type: String, default: '数据名称' },
  showDownload: { type: Boolean, default: false },
  importApi: { type: Function, required: true },
  importDialogTitle: { type: String, default: '导入' },
  fileSize: { type: Number, default: 1024 }
});

const emit = defineEmits(['import-success', 'download-template']);

const importErrorTableId = ref('');
const importDialogRef = ref(null);
const importErrorDialogRef = ref(null);
const fileUploadRef = ref(null);
const fileTableData = ref([]);

const errorColumns = ref([
  { label: '报错行号', prop: 'indexRow', width: 80 },
  { label: props.dataName, prop: 'dataName' },
  { label: '错误描述', prop: 'errorMsg' }
]);

function handleCommand(key) {
  switch (key) {
    case 'download':
      emit('download-template');
      break;
    case 'import':
      importDialogRef.value.dialogVisible();
      break;
  }
}

/**
 * 处理上传逻辑
 * @returns {Promise<unknown>}
 */
function handleUpload(options) {
  const file = options.file;
  const formData = new FormData();
  formData.append('file', file);

  return new Promise((resolve, reject) => {
    props
      .importApi(formData)
      .then((res) => {
        if (res.code === 1) {
          importDialogRef.value.dialogClose();
          emit('import-success');
          $modal.msgSuccess('导入成功');
        }
        resolve(res);
      })
      .catch((err) => {
        console.error('err:', err);
        if (err.code === 0) {
          // 导入失败
          importErrorTableId.value = 'import-error-table_' + $moment().valueOf() + '_end';
          fileUploadRef.value.handleRemove(file);
          fileTableData.value = err.data;
          importErrorDialogRef.value.dialogVisible();
          resolve(err);
          return;
        }
        reject(err);
      });
  });
}

// 导入弹出框 导出按钮
function exportError() {
  tableToExcel(document, importErrorTableId.value, `导入错误列表`);
}
</script>

<style lang="scss" scoped></style>
