import request from '@/utils/network/request.js';

// 查询字典数据列表
export function listData(query) {
  return request({
    url: '/sys-dict-data/page',
    method: 'get',
    params: query
  });
}

// 查询字典数据详细
export function getData(query) {
  return request({
    url: '/sys-dict-data',
    method: 'get',
    params: query
  });
}

// 根据字典类型查询字典数据信息
export function getDicts(query) {
  return request({
    url: '/sys-dict-data/list-dict',
    method: 'get',
    params: query
  });
}

// 新增字典数据
export function addData(data) {
  return request({
    url: '/sys-dict-data',
    method: 'post',
    data: data
  });
}

// 修改字典数据
export function updateData(data) {
  return request({
    url: '/sys-dict-data',
    method: 'put',
    data: data
  });
}

// 删除字典数据
export function delData(data) {
  return request({
    url: '/sys-dict-data',
    method: 'delete',
    data: data
  });
}

/**
 * 修改字典数据状态
 * @param data.id 字典id
 * @param data.dataStatus 字典状态
 */
export function dictStatusChange(data) {
  return request({
    url: '/sys-dict-data/status/change',
    method: 'post',
    data: data
  });
}

export function apiSysDictDataExport(data) {
  return request({
    url: '/sys-dict-data/export',
    method: 'post',
    data,
    responseType: 'blob'
  });
}
