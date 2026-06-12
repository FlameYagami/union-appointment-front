<template>
  <div v-loading="!tinymceLoaded" class="tiny-mce-editor">
    <Editor
      v-if="tinymceOptions"
      :id="tinymceId"
      v-model="content"
      :api-key="apiKey"
      :disabled="disabled"
      :init="tinymceOptions"
    />
  </div>
</template>

<script setup>
import Editor from '@tinymce/tinymce-vue';

import { useImageRemove } from '@/components/TinyMceEditor/hooks/useImageRemove.js';
import { tinyMceFontFormats, tinyMcePlugins, tinyMceToolbar } from '@/components/TinyMceEditor/utils/config.js';
import { $moment } from '@/plugin/tool.js';
import { spliceFilePath } from '@/utils/index.js';

defineOptions({ name: 'TinyMceEditor' });

const props = defineProps({
  apiUploadImage: { type: Function, required: true },
  disabled: { type: Boolean, default: false },
  formatOptions: { type: [Function, null], default: null }
});

const emit = defineEmits(['img-change']);

const content = defineModel('modelValue', {
  required: true,
  default: '<p></p>',
  get: (val) => (!val ? '<p></p>' : val),
  set: (val) => (!val ? '<p></p>' : val)
});
const imgList = defineModel('imgList', { type: Array, default: [] });
const tinymceLoaded = ref(false);
const tinymceScriptUrl = '/libs/tinymce/tinymce.min.js'; // 静态路径，位于 public 目录
const tinymceBaseUrl = `/libs/tinymce`;

const uploadedImageList = [];
const apiKey = 'dd9yj0go2nmqwh5dy8844y0mvg5rosdrgztl2c94hvdvf9ql';
const tinymceId = 'vue-tinymce-' + $moment().valueOf() + ((Math.random() * 1000).toFixed(0) + '');
const tinymceOptions = ref(null);
const { listenToDeleteImages } = useImageRemove(tinymceId, imgList, uploadedImageList, emit);

function initOptions() {
  const options = {
    base_url: tinymceBaseUrl,
    /* 富文本编辑器的id */
    selector: '#' + tinymceId,
    /* 编辑器皮肤样式，默认为浅色模式 */
    // skin: 'oxide-dark',
    /* 设置编辑器的语言为中文 */
    language: 'zh_CN',
    plugins: tinyMcePlugins,
    toolbar: props.disabled ? '' : tinyMceToolbar,
    // /* 编辑器最小高度 */
    min_height: 400,
    // /* 编辑器最大高度 */
    max_height: 650,
    /* 支持的字体大小选项 */
    fontsize_formats: '12px 14px 16px 18px 24px 36px 48px 56px 72px',
    /* 支持的字体格式 */
    font_formats: tinyMceFontFormats,
    /* 允许粘贴所有样式 */
    paste_webkit_styles: 'all',
    /* 合并粘贴内容的格式 */
    paste_merge_formats: true,
    /* 禁止强制使用 Tab 键插入空格 */
    nonbreaking_force_tab: false,
    /* 粘贴时自动清理 HTML 格式 */
    paste_auto_cleanup_on_paste: false,
    /* 文件选择器类型 */
    file_picker_types: 'file',
    /* 是否显示“Powered by TinyMCE”标识 */
    branding: false,
    /* 显示顶部菜单栏 */
    menubar: !props.disabled,
    images_upload_handler: imagesUploadHandler
  };

  return props.formatOptions instanceof Function ? props.formatOptions(options) : options;
}

function imagesUploadHandler(blobInfo) {
  return new Promise((resolve, reject) => {
    if (blobInfo.blob().size / 1024 / 1024 > 10) {
      return reject({
        message: '上传失败，图片大小请控制在 10M 以内',
        remove: true
      });
    } else {
      const params = new FormData();
      params.append('file', blobInfo.blob());
      props
        .apiUploadImage(params)
        .then((res) => {
          if (res.code === 1) {
            res.data.url = spliceFilePath(res.data.filePath);
            uploadedImageList.push(res.data);

            //上传成功，在成功函数里填入图片路径
            resolve(res.data.url);
          } else {
            return reject('HTTP Error: 上传失败' + res.code);
          }
        })
        .catch((err) => {
          console.error(err);
          return reject('上传出错，服务器开小差了呢');
        });
    }
  });
}

/**
 * 动态加载脚本函数
 * @returns {*}
 */
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.referrerPolicy = 'origin';
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

let listenTimer = null;
onMounted(async () => {
  // 动态加载 tinymce.min.js（如果未加载）
  if (!window.tinymce) {
    await loadScript(tinymceScriptUrl);
  }
  await nextTick();
  tinymceOptions.value = initOptions();
  await nextTick();
  listenTimer = setTimeout(() => {
    listenToDeleteImages();
    tinymceLoaded.value = true;
    clearTimeout(listenTimer);
    listenTimer = null;
  }, 1000);
});

onUnmounted(() => {
  /* 在组件销毁前移除监听img标签的计时器，防止开启关闭组件过快导致报错 */
  if (listenTimer) {
    clearTimeout(listenTimer);
    listenTimer = null;
  }
});
</script>

<style lang="scss" scoped>
.tiny-mce-editor {
  width: 100%;

  :deep(.tox-tinymce) {
    z-index: 2333 !important;
    width: 100%;

    .tox-promotion {
      display: none;

      // .tox-menubar {
      //   .box-mbtn {
      //     background-color: red;
      //     height: auto;
      //     margin-top: 0;
      //     margin-bottom: 0;
      //
      //     .tox-mbtn__select-label {
      //     }
      //   }
      // }
      //
      // .box-toolbar__group {
      //   .box-tbtn {
      //     height: auto;
      //     margin-top: 0;
      //     margin-bottom: 0;
      //   }
      // }
    }

    /* 隐藏当前元素显示 */
    .tox-statusbar__path {
      display: none;
    }
  }
}
</style>

<style lang="scss">
.tox-tinymce-aux {
  z-index: 3333 !important;
}
</style>
