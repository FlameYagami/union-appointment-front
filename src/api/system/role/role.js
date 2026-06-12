import request from '@/utils/network/request.js';

// 查询角色列表
export function listRole(query) {
  return request({
    url: '/sys-role/page',
    method: 'get',
    params: query
  });
}

// 查询角色详细
export function getRole(query) {
  return request({
    url: '/sys-role',
    method: 'get',
    params: query
  });
}

// 新增角色
export function addRole(data) {
  return request({
    url: '/sys-role',
    method: 'post',
    data: data
  });
}

// 修改角色
export function updateRole(data) {
  return request({
    url: '/sys-role',
    method: 'put',
    data: data
  });
}

// 角色数据权限
export function dataScope(data) {
  return request({
    url: '/sys-role/dataScope',
    method: 'put',
    data: data
  });
}

/**
 * 角色状态修改
 * @param {Object} data
 * @param {String} data.id
 * @param {String} data.dataStatus
 * @returns {*}
 */
export function changeRoleStatus(data) {
  return request({
    url: '/sys-role/status/change',
    method: 'post',
    data: data
  });
}

// 删除角色
export function delRole(data) {
  return request({
    url: '/sys-role',
    method: 'delete',
    data: data
  });
}

// 查询菜单下拉树结构
export function treeLabelSelect() {
  return request({
    url: '/sys-role/mgmt/menu/tree-label',
    method: 'get'
  });
}

/**
 * 角色导出
 * @param data
 * @returns {*}
 */
export function apiSystemRoleExport(data) {
  return request({
    url: '/system/role/export',
    method: 'post',
    data,
    responseType: 'blob'
  });
}

// 角色标签查询(当前账号可以拥有的所有角色)
export function getRoleMgmtLabel(query) {
  return request({
    url: '/sys-user/mgmt/role/label',
    method: 'get',
    params: query
  });
}

// 查询角色已授权用户列表
export function allocatedUserList(query) {
  return request({
    url: '/sys-role/authUser/allocatedList',
    method: 'get',
    params: query
  });
}

// 查询角色未授权用户列表
export function unallocatedUserList(query) {
  return request({
    url: '/sys-role/authUser/unallocatedList',
    method: 'get',
    params: query
  });
}

// 取消用户授权角色
export function authUserCancel(data) {
  return request({
    url: '/sys-role/authUser/cancel',
    method: 'put',
    data: data
  });
}

// 批量取消用户授权角色
export function authUserCancelAll(data) {
  return request({
    url: '/sys-role/authUser/cancelAll',
    method: 'put',
    params: data
  });
}

// 授权用户选择
export function authUserSelectAll(data) {
  return request({
    url: '/sys-role/authUser/selectAll',
    method: 'put',
    params: data
  });
}

// 根据角色ID查询部门树结构
export function deptTreeSelect(roleId) {
  return request({
    url: '/sys-role/deptTree/' + roleId,
    method: 'get'
  });
}

// 刷新参数缓存
export function refreshRoleCache() {
  return request({
    url: '/sys-role/refresh-cache',
    method: 'post'
  });
}
