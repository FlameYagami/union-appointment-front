export default {
  401: '认证失败，无法访问系统资源',
  403: '当前操作没有权限',
  404: '访问资源不存在',
  default: '系统未知错误，请反馈给管理员'
};

/**
 * 网络请求响应的白名单列表
 * @type {number[]}
 */
export const errorModalWhiteList = [
  /* 当前证件号已经评估 */
  400007, 100000
];
