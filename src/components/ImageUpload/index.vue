<template>
  <div class="component-upload-image">
    <el-upload
      ref="imageUploadRefs"
      v-model:file-list="fileList"
      :action="uploadImgUrl"
      :auto-upload="autoUpload"
      :before-remove="handleDelete"
      :before-upload="handleBeforeUpload"
      :class="{ hide: fileList.length >= limit }"
      :disabled="disabled"
      :drag="drag"
      :headers="headers"
      :limit="limit"
      :multiple="limit > 1"
      :on-error="handleUploadError"
      :on-exceed="handleExceed"
      :on-preview="handlePictureCardPreview"
      :on-success="handleUploadSuccess"
      :show-file-list="true"
      list-type="picture"
    >
      <slot name="trigger">
        <el-icon
          v-if="drag"
          :disabled="fileList.length >= limit"
          class="avatar-uploader-icon"
          size="32"
          style="height: 150px"
        >
          <plus />
        </el-icon>
        <el-button v-else :disabled="fileList.length >= limit" type="primary">点击上传</el-button>
      </slot>
    </el-upload>
    <!-- 上传提示 -->
    <div v-if="showTip" class="el-upload__tip">
      请上传
      <template v-if="fileSize">
        大小不超过 <b style="color: #f56c6c">{{ maxImageSize }} {{ sizeUnit }}</b>
      </template>
      <template v-if="fileType">
        格式为
        <slot name="top-suffix"></slot>
        <b style="color: #f56c6c">{{ fileType.join('/') }}</b>
      </template>
      的文件
    </div>

    <el-dialog v-model="dialogVisible" append-to-body title="预览" width="800px">
      <img :src="dialogImageUrl" alt="" style="display: block; max-width: 100%; margin: 0 auto" />
    </el-dialog>
  </div>
</template>

<script setup>
import { $modal } from '@/plugin/modal.js';
import authUtils from '@/utils/auth.js';

const props = defineProps({
  modelValue: {
    type: [Array]
  }, // 图片数量限制
  limit: {
    type: Number,
    default: 5
  }, // 大小限制(kb)
  fileSize: {
    type: Number,
    default: 5 * 1024
  }, // 文件类型, 例如['png', 'jpg', 'jpeg']
  fileType: {
    type: Array,
    default: () => ['png', 'jpg', 'jpeg']
  },
  drag: {
    type: Boolean,
    default: false
  }, // 是否显示提示
  isShowTip: {
    type: Boolean,
    default: true
  },
  resolutionList: {
    type: Array,
    default: () => []
  },
  disabled: {
    type: Boolean,
    default: false
  },
  uploadUrl: {
    type: String,
    default: ''
  },
  autoUpload: {
    type: Boolean,
    default: true
  }
});

const emit = defineEmits(['upload-Success', 'remove-image']);
const imageUploadRefs = ref(null);
// 正在上传的文件数量
const uploadingFileCount = ref(0);
const uploadList = ref([]);
const dialogImageUrl = ref('');
const dialogVisible = ref(false);

// 上传的图片服务器地址
const uploadImgUrl = computed(() => import.meta.env.VITE_APP_REQUEST_BASE_API + props.uploadUrl);
const headers = ref({ Authorization: 'Bearer ' + authUtils.getToken() });
const fileList = ref([]);

// 图片大小的单位
const sizeUnit = computed(() => (props.fileSize < 1024 ? 'KB' : 'MB'));
const maxImageSize = computed(() => (props.fileSize < 1024 ? props.fileSize : Math.ceil(props.fileSize / 1024)));
const showTip = computed(() => props.isShowTip && (props.fileType || props.fileSize));

let doneLoading;

watch(
  () => props.modelValue,
  (newVal) => {
    // 然后将数组转为对象数组
    fileList.value = newVal
      ? newVal.filter((item) => !!item).map((item) => (typeof item === 'string' ? { name: item, url: item } : item))
      : [];
  },
  {
    deep: true,
    immediate: true
  }
);

// 上传前loading加载
async function handleBeforeUpload(file) {
  let isImg = false;
  if (props.fileType.length) {
    let fileExtension = '';
    if (file.name.lastIndexOf('.') > -1) {
      fileExtension = file.name.slice(file.name.lastIndexOf('.') + 1);
    }
    isImg = props.fileType.some((type) => {
      if (file.type.indexOf(type) > -1) return true;
      if (fileExtension && fileExtension.indexOf(type) > -1) return true;
      return false;
    });
  } else {
    isImg = file.type.indexOf('image') > -1;
  }
  if (!isImg) {
    $modal.msgError(`文件格式不正确, 请上传${props.fileType.join('/')}图片格式文件!`);
    return false;
  }
  if (props.fileSize) {
    const isLt = file.size / 1024 < props.fileSize;
    if (!isLt) {
      // $modal.msgError(`上传头像图片大小不能超过 ${props.fileSize} MB!`);
      $modal.msgError(`上传图片大小不能超过 ${maxImageSize.value} ${sizeUnit.value}!`);
      return false;
    }
  }
  if (props.resolutionList.length === 2) {
    const imageResolution = await getImageResolution(file);
    if (!(imageResolution.width === props.resolutionList[0] && imageResolution.height === props.resolutionList[1])) {
      $modal.msgError(`图片像素应为 ${props.resolutionList[0]} * ${props.resolutionList[1]}`);
      return false;
    }
  }

  doneLoading = $modal.loading('正在上传图片，请稍候...');
  uploadingFileCount.value++;
}

// 文件个数超出
function handleExceed() {
  $modal.msgError(`上传图片数量不能超过 ${props.limit} 个!`);
}

// 上传成功回调
function handleUploadSuccess(res, file) {
  if (res.code === 1) {
    uploadList.value.push({
      name: res.data.filename,
      url: res.data.url,
      id: res.data.id
    });
    uploadedSuccessfully();
    emit('upload-Success', res);
  } else {
    uploadingFileCount.value--;
    doneLoading?.();
    $modal.msgError(res.msg);
    imageUploadRefs.value.handleRemove(file);
    uploadedSuccessfully();
  }
}

// 删除图片
function handleDelete(file) {
  // fileList.value = fileList.value.filter(item => item.name !== file.name);
  fileList.value = fileList.value.filter((item) => item.uid !== file.uid);
  emit('update:modelValue', fileList.value);
  emit('remove-image', file);
  // 使用fileList 控制文件列
  return false;
}

// 上传结束处理
function uploadedSuccessfully() {
  if (uploadingFileCount.value > 0) {
    fileList.value = fileList.value.filter((f) => f.url !== undefined);
    uploadingFileCount.value = 0;
    emit('update:modelValue', fileList.value);
    doneLoading?.();
  }
}

// 上传失败
function handleUploadError() {
  $modal.msgError('上传图片失败');
  doneLoading?.();
}

// 预览
function handlePictureCardPreview(file) {
  dialogImageUrl.value = file.url;
  dialogVisible.value = true;
}

/**
 * 获取图片分辨率
 * @param file
 * @returns {Promise<{width: number, height: number}>}
 */
function getImageResolution(file) {
  const fileReader = new FileReader();
  fileReader.readAsDataURL(file);
  return new Promise((resolve) => {
    fileReader.onloadend = (event) => {
      resolve(fileReader.result);
    };
  })
    .then((result) => {
      const image = new Image();
      image.src = result;
      return (image.onload = () => ({
        width: image.width,
        height: image.height
      }));
    })
    .then((load) => load());
}
</script>

<style lang="scss" scoped>
// .el-upload--picture-card 控制加号部分
:deep(.hide .el-upload--picture-card) {
  display: none;
}

.component-upload-image {
  user-select: none;
}
</style>
