<template>
  <el-image
    :preview-src-list="realSrcList"
    :src="`${realSrc}`"
    :style="`width:${realWidth};height:${realHeight};`"
    append-to-body="true"
    fit="scale-down"
  >
    <template #error>
      <div class="image-slot">
        <el-icon>
          <picture-filled />
        </el-icon>
      </div>
    </template>
  </el-image>
</template>

<script setup>
import { isBase64, isBlobUrl, isExternal } from '@/utils/validate.js';

const props = defineProps({
  imageSrc: {
    type: String,
    default: ''
  },
  imageSrcList: {
    type: Array,
    default: () => []
  },
  width: {
    type: [Number, String],
    default: 600
  },
  height: {
    type: [Number, String],
    default: 360
  }
});

const realSrc = computed(() => {
  if (props.imageSrc) {
    return props.imageSrc;
  }
  if (!props.imageSrcList) {
    return;
  }

  const real_src = props.imageSrcList[0];
  if (isExternal(real_src) || isBase64(real_src) || isBlobUrl(real_src)) {
    return real_src;
  }
  return import.meta.env.VITE_APP_REQUEST_BASE_API + real_src;
});

const realSrcList = computed(() => {
  if (!props.imageSrcList) {
    return;
  }
  const real_src_list = props.imageSrcList;
  const srcList = [];
  real_src_list.forEach((item) => {
    if (isExternal(item) || isBase64(item) || isBlobUrl(item)) {
      return srcList.push(item);
    }
    return srcList.push(import.meta.env.VITE_APP_REQUEST_BASE_API + item);
  });
  return srcList;
});

const realWidth = computed(() => (typeof props.width === 'string' ? props.width : `${props.width}px`));

const realHeight = computed(() => (typeof props.height === 'string' ? props.height : `${props.height}px`));
</script>

<style lang="scss" scoped>
.el-image {
  min-height: 300px !important;
  background-color: #ebeef5;
  border-radius: 5px;
  box-shadow: 0 0 5px 1px #ccc;

  :deep(.el-image__inner) {
    transition: all 0.3s;
    cursor: pointer;

    &:hover {
      transform: scale(1.2);
    }
  }

  :deep(.image-slot) {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 100%;
    font-size: 30px;
    color: #909399;
  }
}
</style>
