<template>
  <slot></slot>
</template>

<script setup>
import { $moment } from '@/plugin/tool.js';
import useSettingsStore from '@/store/modules/settings.js';
import useUserStore from '@/store/modules/user.js';
import { createWatermark } from '@/utils/watermark/index.js';
import { getWatermarkText } from '@/utils/watermark/utils.js';

defineOptions({ name: 'CustomWatermark' });
const userStore = useUserStore();
const { nickname, username, userId, telephone } = storeToRefs(userStore);

const customWatermarkRef = ref(null);
let watermarkContainer = null;
const watermarkConfig = {
  gap: [75, 90],
  fontWeight: '400',
  fontSize: '20px',
  fontFamily: 'serif',
  text: [username.value, nickname.value, $moment().format('YYYYMMDD')],
  color: 'rgba(200,200,200,0.3)',
  bgColor: 'rgba(0,0,0,0)'
};

let observer = null;
let observer2 = null;

watch(
  () => userId.value,
  (newVal, oldVal) => {
    if (!oldVal && !!newVal) {
      createHandler();
    } else {
      removeWatermark();
    }
  }
);

onMounted(() => {
  if (!!userId.value) {
    createHandler();
  } else {
    removeWatermark();
  }
});

onBeforeUnmount(() => {
  if (!!observer) {
    observer.disconnect();
  }
  if (!!observer2) {
    observer2.disconnect();
  }
});

const removeWatermark = () => {
  const container = document.getElementById('watermark-container');
  if (container) {
    container?.remove();
    watermarkContainer = null;
  }
};

function createHandler() {
  const { adminWatermark } = useSettingsStore();
  if (adminWatermark) renderWatermark();
}

/**
 * 水印防篡改处理
 */
function tamperProof() {
  observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      /** 删除处理 **/
      for (const dom of mutation.removedNodes) {
        if (dom === watermarkContainer) {
          renderWatermark();
          return;
        }
      }
      /** 修改处理 **/
      if (mutation.target === watermarkContainer) {
        renderWatermark();
      }
    }
  });

  observer.observe(watermarkContainer, {
    childList: true, // 观察目标子节点的变化，是否有添加或者删除
    attributes: true // 观察属性变动
    // subtree: true, // 观察后代节点，默认为 false
  });

  observer2 = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      /** 删除处理 **/
      for (const dom of mutation.removedNodes) {
        if (dom === watermarkContainer) {
          renderWatermark();
          return;
        }
      }
    }
  });

  observer2.observe(watermarkContainer.parentElement, {
    childList: true // 观察目标子节点的变化，是否有添加或者删除
  });
}

function renderWatermark() {
  removeWatermark();

  customWatermarkRef.value = document.getElementById('app');

  watermarkConfig.text = getWatermarkText(nickname.value, username.value);
  createWatermark(watermarkConfig)
    .then((url) => {
      watermarkContainer = document.createElement('div');
      watermarkContainer.id = 'watermark-container';
      watermarkContainer.style.width = '100vw';
      watermarkContainer.style.height = '100vh';
      watermarkContainer.style.pointerEvents = 'none';
      watermarkContainer.style.position = 'absolute';
      watermarkContainer.style.top = '0';
      watermarkContainer.style.right = '0';
      watermarkContainer.style.bottom = '0';
      watermarkContainer.style.left = '0';
      watermarkContainer.style.backgroundImage = `url(${url})`;
      watermarkContainer.style.backgroundSize = `auto`;
      customWatermarkRef.value.appendChild(watermarkContainer);
    })
    .then(() => {
      tamperProof();
    });
}
</script>

<style lang="scss">
#watermark-container {
  z-index: $base-z-index + 999998 !important;
}
</style>
