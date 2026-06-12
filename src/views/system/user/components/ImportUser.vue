<template>
  <div>
    <el-dropdown @command="handleCommand">
      <el-button v-hasPermi="['server:sys-user:export']" icon="Upload" plain type="info">导入</el-button>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item command="download" icon="Download"> 下载模板</el-dropdown-item>
          <el-dropdown-item command="import" icon="Upload"> 导入数据</el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
    <!-- 导入对话框 -->
    <CustomDialog ref="customDialogRefs" :confirm="submitFileForm" :title="upload.title" width="400px">
      <el-upload
        ref="uploadRef"
        :action="upload.url"
        :auto-upload="true"
        :disabled="upload.isUploading"
        :headers="upload.headers"
        :limit="1"
        :on-progress="handleFileUploadProgress"
        :on-success="handleFileSuccess"
        accept=".xlsx, .xls"
        drag
      >
        <el-icon class="el-icon--upload">
          <upload-filled />
        </el-icon>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <template #tip>
          <div class="el-upload__tip text-center">
            <span>仅允许导入xls、xlsx格式文件。</span>
          </div>
        </template>
      </el-upload>
    </CustomDialog>
    <CustomDialog ref="importErrorDialogRefs" title="导入错误列表">
      <el-table id="fileTableData" :data="fileTableData" max-height="520px">
        <el-table-column :show-overflow-tooltip="true" align="center" label="序号" prop="indexRow" width="80" />
        <el-table-column :show-overflow-tooltip="true" align="center" label="账号" prop="dataName" />
        <el-table-column :show-overflow-tooltip="true" align="center" label="错误描述" prop="errorMsg" />
      </el-table>
    </CustomDialog>
  </div>
</template>

<script setup>
import { apiSysUserTemplate } from '@/api/system/user/user.js';
import { $download } from '@/plugin/download.js';
import { $modal } from '@/plugin/modal.js';
import authUtils from '@/utils/auth.js';

defineOptions({ name: 'ImportUser' });
const emit = defineEmits(['query-handler']);

const uploadRef = ref(null);
const customDialogRefs = ref(null);
const importErrorDialogRefs = ref(null);
const fileTableData = ref([]);

/*** 用户导入参数 */
const upload = reactive({
  // 是否显示弹出层（用户导入）
  open: false, // 弹出层标题（用户导入）
  title: '', // 是否禁用上传
  isUploading: false, // 设置上传的请求头部
  headers: { Authorization: 'Bearer ' + authUtils.getToken() }, // 上传的地址
  url: import.meta.env.VITE_APP_REQUEST_BASE_API + '/sys-user/import'
});

function handleCommand(key) {
  switch (key) {
    case 'download':
      /** 下载模板操作 */
      $download.file(apiSysUserTemplate, {}, `用户导入模板_{DATETIME}.xlsx`);
      break;
    case 'import':
      customDialogRefs.value.dialogVisible();
      break;
  }
}

/**文件上传中处理 */
const handleFileUploadProgress = (event, file, fileList) => {
  upload.isUploading = true;
};

/** 文件上传成功处理 */
const handleFileSuccess = (response, file, fileList) => {
  fileTableData.value = [];
  customDialogRefs.value.dialogClose();
  upload.isUploading = false;
  uploadRef.value.handleRemove(file);
  // proxy.$alert("<div style='overflow: auto;overflow-x: hidden;max-height: 70vh;padding: 10px 20px 0;'>" + response.msg + "</div>", "导入结果", {dangerouslyUseHTMLString: true});

  if (response.code === 1) {
    $modal.msgSuccess(response.msg);
    emit('query-handler');
    return;
  }
  if (response.code === 0) {
    fileTableData.value = response.data;
    importErrorDialogRefs.value.dialogVisible();
  }
  $modal.msgError(response.msg);
};

/** 提交上传文件 */
function submitFileForm() {
  uploadRef.value.submit();
}
</script>

<style lang="scss" scoped></style>
