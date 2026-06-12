import request from '@/utils/network/request.js';

/**
 * 异常日志分页查询
 * @param params.startTime
 * @param params.endTime
 * @param params.username
 * @returns {*}
 */
export function getSysExceptionLogPage(params) {
  return request({
    url: '/sys-exception-log/page',
    method: 'get',
    params: params
  });
}

/**
 * 修改黑名单状态
 * @param data.blacklistStatus 黑名单状态(1:是, 0:否)
 * @param data.id 用户id
 * @returns {*}
 */
export function sysExceptionLogBlacklistChange(data) {
  return request({
    url: '/sys-exception-log/blacklist/change',
    method: 'post',
    data: data
  });
}
