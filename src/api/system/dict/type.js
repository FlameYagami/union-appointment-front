import request from '@/utils/network/request.js';

// 查询字典类型列表
export function listType(query) {
  return request({
    url: '/sys-dict/page',
    method: 'get',
    params: query
  });
}

// 查询字典类型详细
export function getType(query) {
  return request({
    url: '/sys-dict',
    method: 'get',
    params: query
  });
}

// 新增字典类型
export function addType(data) {
  return request({
    url: '/sys-dict',
    method: 'post',
    data: data
  });
}

// 修改字典类型
export function updateType(data) {
  return request({
    url: '/sys-dict',
    method: 'put',
    data: data
  });
}

// 删除字典类型
export function delType(data) {
  return request({
    url: '/sys-dict',
    method: 'delete',
    data: data
  });
}

// 刷新字典缓存
export function sysDictRefreshCache(query) {
  return request({
    url: '/sys-dict/refresh-cache',
    method: 'get',
    params: query
  });
}

export function sysDictImport(data) {
  return request({
    url: '/sys-dict/import',
    method: 'post',
    data: data,
    headers: { 'Content-Type': 'multipart/form-data' }
  });
}

export function apiSysDictExport(data) {
  return request({
    url: '/sys-dict/export',
    method: 'post',
    data,
    responseType: 'blob'
  });
}
