import axios from 'axios';
import md5 from 'js-md5';

import { CacheKey } from '@/config/cache-key.config.js';
import config from '@/config/index.js';
import { noLoginRequiredRoutePathList } from '@/config/router.config.js';
import { CACHE } from '@/plugin/cache.js';
import { $modal } from '@/plugin/modal.js';
import { $moment, $uuidV4 } from '@/plugin/tool.js';
import { currentRoute } from '@/router/index.js';
import useUserStore from '@/store/modules/user.js';
import authUtils from '@/utils/auth.js';
import errorCode, { errorModalWhiteList } from '@/utils/network/errorCode.js';
import { useRequestLoading } from '@/utils/network/requestLoading.js';
import { toLoginRoute } from '@/utils/routes.js';
import { transformParams } from '@/utils/tool/tool.js';

import { handleDecryptData, handleEncryptData, getCryptoEnabled } from './crypto.js';

const { requestRepeatSubmitInterval, encryptWhiteList } = config;

/* 需要加密的请求方式 */
const CryptoEnabledConfigMethods = ['post', 'put', 'patch', 'delete'];
const repeatSubmitConfigMethods = ['post', 'put', 'patch', 'delete'];
const requestAbortControllerMap = new Map();
const { startRequestLoading, closeRequestLoading } = useRequestLoading({ abortRequest });

/**
 * 创建axios实例
 */
const service = axios.create({
  /* axios中请求配置有baseURL选项，表示请求URL公共部分 */
  baseURL: import.meta.env.VITE_APP_REQUEST_BASE_API,
  headers: {
    'Content-Type': 'application/json;charset=utf-8',
    platform: '1'
  } /* 超时 */,
  timeout: 300000,
  paramsSerializer: (params) => {
    return transformParams(params);
  }, // ✅ 全局 transformRequest 拦截器
  transformRequest: transformRequest
});

/**
 * 请求拦截器
 */
service.interceptors.request.use(interceptorsRequestFulfilled, interceptorsRequestRejected);

/**
 * 响应拦截器
 */
service.interceptors.response.use(interceptorsResponseFulfilled, interceptorsResponseRejected);

/**
 * 请求拦截器成功处理
 * @param {ExpandAxiosRequestParameters} config
 */
function interceptorsRequestFulfilled(config) {
  config.requestKey = createRequestKey();
  startRequestLoading(config);

  /* 取消请求 */
  if (config.isAllowedAbort !== false) {
    const controller = new AbortController();
    config.signal = controller.signal;
    requestAbortControllerMap.set(config.requestKey, controller);
    delete config.isNeedAbort;
  }

  /* 是否需要设置 token true-不需要、false-需要 */
  const isToken = (config.headers || {}).isToken !== false;
  if (authUtils.getToken() && isToken) {
    config.headers['Authorization'] = 'Bearer ' + authUtils.getToken(); // 让每个请求携带自定义token 请根据实际情况自行修改
  }

  /* 请求加密 */
  const needEncrypt =
    CryptoEnabledConfigMethods.includes(config.method) &&
    getCryptoEnabled() === '1' &&
    !encryptWhiteList.includes(config.url) &&
    config.headers['Content-Type']?.includes('application/json');

  if (needEncrypt) {
    config.data =
      typeof config.data === 'object'
        ? handleEncryptData(JSON.stringify(config.data), authUtils.kernel(), authUtils.initial())
        : handleEncryptData(config.data, authUtils.kernel(), authUtils.initial());

    config.headers['sign'] = md5(authUtils.getToken() + config.data + authUtils.kernel());
  } else if (typeof config.data === 'object' && !config.headers['Content-Type']?.includes('multipart/form-data')) {
    config.data = JSON.stringify(config.data);
  }

  /* 是否阻止数据重复提交 true-需要、false-不需要 */
  if (repeatSubmitConfigMethods.includes(config.method) && config.preventRepeatSubmit !== false) {
    const requestObj = {
      /* 请求地址 */
      url: config.url,
      /* 请求数据 */
      data: config.data,
      /* 请求时间 */
      time: $moment().valueOf()
    };
    const sessionObj = CACHE.sessionStorageCache.getJSON(CacheKey.ReqDuplicateSubmitKey) || {};

    const isRepeatSubmit =
      sessionObj.data === requestObj.data &&
      requestObj.time - sessionObj.time < requestRepeatSubmitInterval &&
      sessionObj.url === requestObj.url;
    if (isRepeatSubmit) {
      const message = '数据正在处理，请勿重复提交';
      console.warn(`[${sessionObj.url}]: ` + message);
      return Promise.reject({
        code: 'ERR_REPEAT_SUBMIT',
        config,
        message
      });
    } else {
      CACHE.sessionStorageCache.setJSON(CacheKey.ReqDuplicateSubmitKey, requestObj);
    }
  }

  return config;
}

/**
 * 请求拦截器失败处理
 * @param error
 * @returns {*}
 */
function interceptorsRequestRejected(error) {
  console.error(error);
  closeRequestLoading(error?.config?.requestKey);
  requestAbortControllerMap.delete(error?.config?.requestKey);
  return Promise.reject(error);
}

/**
 * 响应拦截器成功处理
 * @param {ExpandAxiosResponseParameters} response
 * @returns {*}
 */
function interceptorsResponseFulfilled(response) {
  // 未设置状态码则默认成功状态
  const code = response.data.code || 200;
  // 获取错误信息
  const msg = errorCode[code] || response.data.msg || errorCode['default'];
  const encrypt = response.data.encrypt;
  if (encrypt && encrypt === '1') {
    const decryptData = handleDecryptData(response.data.data, authUtils.kernel(), authUtils.initial());
    response.data.data = JSON.parse(decryptData);
  }
  let result = null;
  if (response.request.responseType === 'blob' || response.request.responseType === 'arraybuffer') {
    result = handleFileResponse(response);
  } else if (code === 401) {
    if (!noLoginRequiredRoutePathList.includes(currentRoute.value.path)) {
      $modal
        .confirm({
          message: '登录状态已过期, 您可以继续留在该页面, 或者重新登录',
          confirmButtonText: '重新登录'
        })
        .then(() => useUserStore().logOut())
        .then(() => toLoginRoute())
        .then(() => $modal.closeModal())
        .catch(() => {
          $modal.closeModal();
        });
    }
    result = Promise.reject(response.data);
  } else if (code === 500) {
    $modal.msgError(msg);
    console.error(msg);
    result = Promise.reject(response.data);
  } else if (code !== 1) {
    !errorModalWhiteList.includes(code) && $modal.msgError(msg);
    console.error(msg);
    result = Promise.reject(response.data);
  } else {
    result = Promise.resolve(response.data);
  }
  closeRequestLoading(response?.config?.requestKey);
  requestAbortControllerMap.delete(response?.config?.requestKey);
  return result;
}

/**
 * 响应拦截器失败处理
 * @param error
 * @returns {*}
 */
function interceptorsResponseRejected(error) {
  let { message } = error;
  let showModal = true;
  if (error.code === 'ERR_CANCELED') {
    message = '请求已取消';
    showModal = false;
  } else if (message === 'Network Error') {
    message = '网络异常';
  } else if (message.includes('timeout')) {
    message = '系统接口请求超时';
  } else if (message.includes('Request failed with status code')) {
    message = '系统接口' + message.substring(message.length - 3) + '异常';
  }
  if (showModal) $modal.msgError(message);
  console.error(message);
  closeRequestLoading(error?.config?.requestKey);
  requestAbortControllerMap.delete(error?.config?.requestKey);
  return Promise.reject(error);
}

/**
 * 请求参数转换
 * @param data
 * @param headers
 * @returns {string}
 */
function transformRequest(data, headers) {
  const contentType = headers?.['Content-Type'] || headers?.common?.['Content-Type'];

  // 如果 data是字符串且Content-Type是JSON / data是文件，跳过 JSON.stringify 原样传输
  if (
    (typeof data === 'string' && contentType?.includes('application/json')) ||
    contentType?.includes('multipart/form-data')
  ) {
    return data;
  }

  // 其他情况让 Axios 默认处理
  return JSON.stringify(data);
}

/**
 * 处理取消请求
 */
function abortRequest(requestKey) {
  if (requestAbortControllerMap.has(requestKey)) {
    requestAbortControllerMap.get(requestKey).abort();
    requestAbortControllerMap.delete(requestKey);
    closeRequestLoading(requestKey);
  }
}

/**
 * 在切换路由时取消所有请求
 */
export function abortRequestOnSwitchRoute() {
  if (requestAbortControllerMap.size > 0) {
    requestAbortControllerMap.keys().forEach((requestKey) => {
      abortRequest(requestKey);
    });
  }
}

/**
 * 创建 请求的唯一键
 * @returns {string}
 */
function createRequestKey() {
  return [$moment().valueOf(), $uuidV4()].join('|');
}

/**
 * 处理文件响应
 * @param {AxiosResponse} res - 响应对象
 * @returns {*}
 */
function handleFileResponse(res) {
  const contentType = res.headers['content-type'];
  let result;
  if (contentType.includes('application/vnd.ms-excel')) {
    result = res.data;
  } else if (contentType.includes('application/json')) {
    result = new Promise((resolve, reject) => {
      res.data
        .text()
        .then((res) => {
          const data = JSON.parse(res);
          reject(data);
        })
        .catch((err) => {
          console.error(err);
          reject();
        });
    });
  } else {
    result = Promise.reject();
  }
  return result;
}

export default service;
