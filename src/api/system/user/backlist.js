import request from '@/utils/network/request.js';

/**
 * 黑名单分页查询
 * @param params.username 账号
 * @param params.nickname 姓名
 * @param params.telephone 手机号
 * @auth server:sys-blacklist:page
 * @returns {*}
 */
export function getSysBlacklistPage(params) {
  return request({
    url: '/sys-blacklist/page',
    method: 'get',
    params: params
  });
}

/**
 * 修改黑名单状态
 * @param data.blacklistStatus 黑名单状态(1:是, 0:否)
 * @param data.id 用户id
 * @auth server:sys-blacklist:edit
 * @returns {*}
 */
export function sysBlacklistStatusChange(data) {
  return request({
    url: '/sys-blacklist/blacklist/change',
    method: 'post',
    data: data
  });
}

export function apiSysBlacklistExport(data) {
  return request({
    url: 'sys-blacklist/export',
    method: 'post',
    data,
    responseType: 'blob'
  });
}
