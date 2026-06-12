import request from '@/utils/network/request.js';

// 查询参数列表
export function listConfig(query) {
  return request({
    url: '/sys-config/page',
    method: 'get',
    params: query
  });
}

// 查询参数详细
export function getConfig(query) {
  return request({
    url: '/sys-config',
    method: 'get',
    params: query
  });
}

/**
 * 查询配置值
 * @param configKey
 * @returns {*}
 */
export function apiGetSysConfigValue(configKey) {
  return request({
    url: '/sys-config/value',
    method: 'get',
    params: { configKey }
  });
}

/**
 * 查询配置值列表
 * @param configKeys
 * @returns {*}
 */
export function apiGetSysConfigValues(configKeys) {
  return request({
    url: '/sys-config/values',
    method: 'get',
    params: { configKeys }
  });
}

// 新增参数配置
export function addConfig(data) {
  return request({
    url: '/sys-config',
    method: 'post',
    data: data
  });
}

// 修改参数配置
export function updateConfig(data) {
  return request({
    url: '/sys-config',
    method: 'put',
    data: data
  });
}

// 删除参数配置
export function delConfig(data) {
  return request({
    url: '/sys-config',
    method: 'delete',
    data: data
  });
}

// 刷新参数缓存
export function refreshCache() {
  return request({
    url: '/sys-config/refresh-cache',
    method: 'get'
  });
}

export function apiSysConfigExport(data) {
  return request({
    url: '/sys-config/export',
    method: 'post',
    data,
    responseType: 'blob'
  });
}
