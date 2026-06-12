import axios from 'axios';

import { $modal } from '@/plugin/modal.js';

const VERSION_FILE = '/version.json';
/* 5分钟检查一次 */
const CHECK_INTERVAL = 1000 * 60 * 5;

let polling;

// 这个方法需要在 main.js 里面调用
export function initVersionCheck() {
  clearInterval(polling);
  // 定时检查
  polling = setInterval(checkVersion, CHECK_INTERVAL);
}

async function checkVersion() {
  try {
    const { data } = await axios.get(VERSION_FILE + '?t=' + Date.now());
    if (__APP_VERSION__ !== data.version) {
      showUpdateNotification();
    }
  } catch (error) {
    console.error('Version check failed:', error);
  }
}

function showUpdateNotification() {
  clearInterval(polling);
  polling = null;

  $modal
    .confirm({
      message: h('div', null, [
        h('p', null, '检测到系统版本更新，是否立即刷新页面？'),
        h(
          'p',
          { style: { color: '#F56C6C', fontSize: '12px', lineHeight: 1, paddingTop: '5px' } },
          '如果您正在填写表单，请点击[稍后]'
        )
      ]),
      type: 'success',
      cancelButtonText: '稍后',
      confirmButtonText: '刷新'
    })
    .then(() => {
      window.location.reload();
    })
    .catch((err) => {
      console.error(err);
    })
    .finally(() => {
      initVersionCheck();
    });
}
