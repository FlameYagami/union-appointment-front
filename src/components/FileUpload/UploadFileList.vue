<template>
  <!-- 文件列表 -->
  <transition-group :class="'el-upload-list--' + listType" class="el-upload-list" name="el-fade-in-linear" tag="ul">
    <li v-for="file in listData" :key="file.uid" class="el-upload-list__item is-ready">
      <img
        v-if="listType === 'picture'"
        :src="file.url"
        alt=""
        class="el-upload-list__item-thumbnail"
        @click="handlePreview(file.url)"
      />
      <div class="el-upload-list__item-info" @click="handlePreview(file.url)">
        <a class="el-upload-list__item-name">
          <el-icon><Document /></el-icon>
          <span class="el-upload-list__item-file-name">{{ getFileName(file.name) }}</span>
        </a>
      </div>
      <ct-button
        class="upload-file-list__item-close el-icon--close"
        icon="Close"
        icon-btn
        @click="handleRemove(file)"
      />
      <div class="el-upload-list__item-status-label">
        <template v-if="file.status === 'success'">
          <el-icon class="el-icon--success"><Check /></el-icon>
        </template>
        <template v-else-if="file.status === 'fail'">
          <el-icon class="el-icon--error"><Close /></el-icon>
        </template>
      </div>
    </li>
  </transition-group>
</template>

<script setup>
defineOptions({ name: 'UploadFileList' });

const props = defineProps({
  listData: { type: Array, default: () => [] },
  listType: { type: String, default: 'picture' },
  onRemove: { type: [Function, null], default: null },
  onPreview: { type: [Function, null], default: null }
});

/**
 * 获取文件名称
 */
const getFileName = computed(() => {
  return (name) => {
    if (name.lastIndexOf('/') > -1) {
      return name.slice(name.lastIndexOf('/') + 1);
    } else {
      return name;
    }
  };
});

const handlePreview = (file) => {
  if (props.onPreview instanceof Function) {
    props.onPreview(file);
  } else {
    new Error('onPreview 不是一个函数');
  }
};

const handleRemove = (file) => {
  if (props.onRemove instanceof Function) {
    props.onRemove(file);
  } else {
    new Error('onRemove 不是一个函数');
  }
};
</script>

<style scoped lang="scss">
.el-upload-list__item-thumbnail {
  @include test-bg(red);
}
</style>
