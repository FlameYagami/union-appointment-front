import { type ElMessageBoxOptions, type MessageOptions, type NotificationOptions } from 'element-plus';

import loadingModal from './loading.js';

export const modalInstance = {
  /**
   * 消息提示
   * @param {string} content 消息内容
   * @param {MessageOptions} [options] 消息选项
   */
  msg(content: string, options: MessageOptions = {}) {
    ElMessage.info({ message: content, ...options });
  },

  /**
   * 错误消息
   * @param {string} content 错误消息内容
   * @param {MessageOptions} [options] 错误消息选项
   */
  msgError(content: string, options: MessageOptions = {}) {
    ElMessage.error({ message: content, ...options });
  },

  /**
   * 成功消息
   * @param {string} content 成功消息内容
   * @param {MessageOptions} [options] 成功消息选项
   */
  msgSuccess(content: string, options: MessageOptions = {}) {
    ElMessage.success({ message: content, ...options });
  },

  /**
   * 警告消息
   * @param {string} content 警告消息内容
   * @param {MessageOptions} [options] 警告消息选项
   */
  msgWarning(content: string, options: MessageOptions = {}) {
    ElMessage.warning({ message: content, ...options });
  },

  /**
   * 弹出提示
   * @param {string | ElMessageBoxOptions} param 弹出提示选项
   */
  alert(param: string | ElMessageBoxOptions) {
    const { message, options } = handleParam(param, {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });
    return ElMessageBox.alert(message, '系统提示', options);
  },

  /**
   * 错误提示
   * @param {string | ElMessageBoxOptions} param 错误提示选项
   */
  alertError(param: string | ElMessageBoxOptions) {
    const { message, options } = handleParam(param, { type: 'error' });
    return ElMessageBox.alert(message, '系统提示', options);
  },

  /**
   * 成功提示
   * @param {string | ElMessageBoxOptions} param 成功提示选项
   */
  alertSuccess(param: string | ElMessageBoxOptions) {
    const { message, options } = handleParam(param, { type: 'success' });
    return ElMessageBox.alert(message, '系统提示', options);
  },

  /**
   * 警告提示
   * @param {string | ElMessageBoxOptions} param 警告提示选项
   */
  alertWarning(param: string | ElMessageBoxOptions) {
    const { message, options } = handleParam(param, { type: 'warning' });
    return ElMessageBox.alert(message, '系统提示', options);
  },

  /**
   * 确认窗体 警告
   * @param {string | ElMessageBoxOptions} param 确认窗体选项
   */
  confirm(param: string | ElMessageBoxOptions) {
    const { message, options } = handleParam(param, {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
      showCancelButton: true,
      closeOnClickModal: false
    });
    return ElMessageBox.confirm(message, '系统提示', options);
  },

  /**
   * 确认窗体 成功
   * @param {string | ElMessageBoxOptions} param 确认窗体选项
   */
  confirmSuccess(param: string | ElMessageBoxOptions) {
    const { message, options } = handleParam(param, {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'success',
      showCancelButton: true
    });

    return ElMessageBox.confirm(message, '系统提示', options);
  },

  /**
   * 提交内容
   * @param {string | ElMessageBoxOptions} param 提交内容选项
   */
  prompt(param: string | ElMessageBoxOptions) {
    const { message, options } = handleParam(param, {
      confirmButtonText: '确定',
      cancelButtonText: '取消'
    });
    return ElMessageBox.prompt(message, '系统提示', options);
  },

  /**
   * 通知提示
   * @param {NotificationOptions} content 通知提示选项
   */
  notify(content: NotificationOptions) {
    ElNotification.info(content);
  },

  /**
   * 错误通知
   * @param {NotificationOptions} content 错误通知选项
   */
  notifyError(content: NotificationOptions) {
    ElNotification.error(content);
  },

  /**
   * 成功通知
   * @param {NotificationOptions} content 成功通知选项
   */
  notifySuccess(content: NotificationOptions) {
    ElNotification.success(content);
  },

  /**
   * 警告通知
   * @param {NotificationOptions} content 警告通知选项
   */
  notifyWarning(content: NotificationOptions) {
    ElNotification.warning(content);
  },

  /**
   * 打开loading 遮罩层
   * @param {ModalLoadingOptions | string} [content] loading 遮罩层选项
   */
  loading: loadingModal.startLoading,

  /**
   * 关闭遮罩层
   * @param {string} key loading 遮罩层key
   */
  closeLoading: loadingModal.closeLoading,

  /**
   * 关闭modal
   */
  closeModal() {
    ElMessageBox.close();
  }
};

/**
 * 处理参数
 * @param param
 * @param defaultOpt
 * @returns
 */
function handleParam(
  param: string | ElMessageBoxOptions,
  defaultOpt: ElMessageBoxOptions
): {
  message: ElMessageBoxOptions['message'];
  options: ElMessageBoxOptions;
} {
  let message: ElMessageBoxOptions['message'];
  if (typeof param === 'string') {
    message = param;
  } else {
    message = param.message;
    delete param.message;
    Object.assign(defaultOpt, param);
  }
  return {
    message,
    options: defaultOpt
  };
}
