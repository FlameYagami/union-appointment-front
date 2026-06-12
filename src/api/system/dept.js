import request from '@/utils/network/request.js';

// 查询部门列表
export function listDept(query) {
  return request({
    url: '/sys-dept/tree',
    method: 'get',
    params: query
  });
}

/**
 * 部门树形结构标签查询
 */
export function apiGetSysDeptTreeLabel() {
  return request({
    url: '/sys-dept/tree-label',
    method: 'get'
  });
}

// 查询部门详细
export function getDept(query) {
  return request({
    url: '/sys-dept',
    method: 'get',
    params: query
  });
}

// 新增部门
export function addDept(data) {
  return request({
    url: '/sys-dept',
    method: 'post',
    data: data
  });
}

// 修改部门
export function updateDept(data) {
  return request({
    url: '/sys-dept',
    method: 'put',
    data: data
  });
}

// 删除部门
export function delDept(data) {
  return request({
    url: '/sys-dept',
    method: 'delete',
    data: data
  });
}
