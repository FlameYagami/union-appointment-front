import request from '@/utils/network/request.js';

/**
 * 查询登录日志列表
 * @param query
 * @returns {*}
 */
export function apiGetSysLoginLogPage(query) {
  return request({
    url: '/sys-login-log/page',
    method: 'get',
    params: query
  });
}
