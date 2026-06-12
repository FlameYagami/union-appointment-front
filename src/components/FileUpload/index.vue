<template>
  <div class="upload-file">
    <el-upload
      ref="uploadRef"
      v-model:file-list="fileList"
      :auto-upload="autoUpload"
      :class="randomClassName"
      :disabled="disabled"
      :drag="drag"
      :limit="limit"
      :multiple="limit > 1"
      :on-change="handleChange"
      :on-exceed="handleExceed"
      :show-file-list="false"
      :http-request="httpRequest"
      action="#"
      class="upload-file-uploader"
    >
      <template #default>
        <slot name="default">
          <el-button type="primary">选取文件</el-button>
        </slot>
      </template>

      <!--上传提示-->
      <template v-if="showTip" #tip>
        <div class="el-upload__tip">
          <slot :file-type="fileType" :max-file-size="maxFileSize" :size-unit="sizeUnit" name="upload-tip">
            请上传
            <span v-if="fileSize"
              >大小不超过 <b>{{ maxFileSize }} {{ sizeUnit }}</b></span
            >
            <span v-if="fileType"
              >格式为 <b>{{ fileType.join('/') }}</b></span
            >
            的文件
          </slot>
        </div>
      </template>
    </el-upload>

    <!--已上传列表-->
    <upload-file-list v-if="showList" :list-data="fileList" :on-preview="handlePreview" :on-remove="handleRemove" />

    <CustomDialog ref="imagePreviewDialogRef" :show-footer="false" title="预览图片">
      <ImagePreview :image-src="previewImageUrl" />
    </CustomDialog>
  </div>
</template>

<script setup>
import UploadFileList from '@/components/FileUpload/UploadFileList.vue';
import { $modal } from '@/plugin/modal.js';

defineOptions({ name: 'FileUpload' });

const props = defineProps({
  /** 数量限制 **/
  limit: {
    type: Number,
    default: 5
  },
  /** 大小限制(KB) **/
  fileSize: {
    type: Number,
    default: 1024
  },
  /** 文件类型, 例如['png', 'jpg', 'jpeg'] **/
  fileType: {
    type: Array,
    default: () => ['doc', 'xls', 'ppt', 'txt', 'pdf', 'png', 'jpg', 'jpeg']
  },
  /** 列表类型 picture | text **/
  listType: {
    type: String,
    default: 'picture'
  },
  /** 是否显示提示 **/
  isShowTip: {
    type: Boolean,
    default: true
  },
  drag: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },

  /**
   * 是否自动上传(true:选择完文件后直接上传; false:选择完文件后需要手动调用上传方法)
   */
  autoUpload: {
    type: Boolean,
    default: true
  },
  showList: {
    type: Boolean,
    default: true
  },
  uploadHandler: {
    type: [Function, null],
    default: null
  }
});

const emit = defineEmits(['upload-success', 'upload-fail']);

/**
 * 待上传文件列表
 * @type {ModelRef<UploadUserFile[], string>}
 */
const fileList = defineModel('modelValue', {
  type: Array,
  default: () => []
});
const imagePreviewDialogRef = shallowRef(null);
const previewImageUrl = ref(null);
const uploadRef = shallowRef(null);
const randomClassName = ref('');

/* 文件大小的单位 */
const sizeUnit = computed(() => (props.fileSize < 1024 ? 'KB' : 'MB'));
const maxFileSize = computed(() => (props.fileSize < 1024 ? props.fileSize : Math.ceil(props.fileSize / 1024)));
const showTip = computed(() => props.isShowTip && (props.fileType || props.fileSize));

/**
 * 文件状态改变时的钩子，添加文件、上传成功和上传失败时都会被调用
 */
function handleChange(file) {}

/**
 * 校验文件
 * @param file
 * @returns {boolean}
 */
const checkFile = (file) => {
  /* 校检文件类型 */
  if (props.fileType.length) {
    const fileName = file.name.split('.');
    const fileExt = fileName[fileName.length - 1];
    const isTypeOk = props.fileType.indexOf(fileExt) >= 0;
    if (!isTypeOk) {
      $modal.msgError(`文件格式不正确, 请上传${props.fileType.join('/')}格式文件!`);
      handleRemove(file);
      return false;
    }
  }

  /* 校检文件大小 */
  if (props.fileSize && file.size / 1024 > props.fileSize) {
    $modal.msgError(`上传文件大小不能超过 ${maxFileSize.value} ${sizeUnit.value}!`);
    handleRemove(file);
    return false;
  }

  return true;
};

/**
 * 选择的文件数量超出
 */
function handleExceed() {
  $modal.msgError(`上传文件数量不能超过 ${props.limit} 个!`);
}

/**
 * 删除文件
 * @param file
 */
function handleRemove(file) {
  uploadRef.value.handleRemove(file);
}

const httpRequest = async (options) => {
  if (!checkFile(options.file)) return;
  if (props.uploadHandler instanceof Function) {
    return await props.uploadHandler(options);
    // const closeLoading = $modal.loading('正在上传文件，请稍候...');
    // const res = await props.uploadHandler(options);
    // closeLoading();
    // return res;
  } else {
    new Error('props.uploadHandler 必须是一个异步函数');
  }
};

function handlePreview(url) {
  imagePreviewDialogRef.value.dialogVisible();
  previewImageUrl.value = url;
}

defineExpose({
  handleRemove
});
</script>

<style lang="scss" scoped>
.el-upload-list__item {
  display: flex;
  line-height: 2;
  border: 1px solid #e4e7ed;
  border-radius: 5px;

  .el-upload-list__item-thumbnail {
    cursor: pointer;
  }

  .el-upload-list__item-file-name {
    cursor: pointer;
  }

  .el-icon--close {
    display: block;
  }
}

.el-upload__tip {
  b {
    color: #f56c6c;
  }
}
</style>
