import config from '@/config/index.js';
import { $modal } from '@/plugin/modal.js';

const { requiredLoadingWhiteList, requiredLoadingDelay, requiredLoadingCancelButtonDelay } = config;

export function useRequestLoading({ abortRequest }) {
  /* 记录正在进行中且需要loading的请求 */
  const loadingRequestMap = new Map();

  let closeLoading = null;

  /**
   * 开启loading
   * @param {ExpandAxiosRequestParameters} config
   */
  function startRequestLoading(config) {
    const { requestKey, notLoading, url, method } = config;
    if (!appLoaded() || notLoading || requiredLoadingWhiteList.includes(url)) return;
    loadingRequestMap.set(requestKey, config);
    closeLoading = $modal.loading({
      text: '请求中...',
      cancelButtonHandler,
      showCancelButton: method === 'get',
      showCancelButtonDelay: method === 'get' ? requiredLoadingCancelButtonDelay : undefined,
      delay: requiredLoadingDelay
    });
  }

  /**
   * 关闭loading
   * @param {string} requestKey
   */
  function closeRequestLoading(requestKey) {
    if (loadingRequestMap.has(requestKey)) {
      loadingRequestMap.delete(requestKey);

      if (loadingRequestMap.size === 0 && typeof closeLoading === 'function') {
        closeLoading();
        closeLoading = null;
      }
    }
  }

  function cancelButtonHandler() {
    /* 点击取消按钮后, 关闭loading */
    closeLoading();
    closeLoading = null;
    /* 保存将要取消的请求key， 后续用于取消请求 */
    const keys = Array.from(loadingRequestMap.keys());
    /* 关闭loading后, 清空所有记录的请求 */
    loadingRequestMap.clear();
    /* 取消所有未完成的请求 */
    keys.forEach((key) => {
      abortRequest(key);
    });
  }

  /**
   * 获取系统初始loading, 判断Vue是否完成加载(使用惰性函数，避免重复判断)
   * @returns {boolean}
   */
  function appLoaded() {
    const firstLoadingWrp = document.querySelector('.first-loading-wrp');
    if (firstLoadingWrp) return false;
    if (!firstLoadingWrp) {
      appLoaded = () => true;
      return true;
    }
  }

  return {
    startRequestLoading,
    closeRequestLoading
  };
}
