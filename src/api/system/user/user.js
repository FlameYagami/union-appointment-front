import { $moment } from '@/plugin/tool.js';
import { handleEncryptData } from '@/utils/network/crypto.js';
import request from '@/utils/network/request.js';

// 查询用户列表
export function listUser(query) {
  return request({
    url: '/sys-user/page',
    method: 'get',
    params: query
  });
}

// 查询用户详细
export function apiGetSysUser(id) {
  return request({
    url: '/sys-user',
    method: 'get',
    params: { id }
  });
}

// 新增用户
export function addUser(data) {
  return request({
    url: '/sys-user',
    method: 'post',
    data: data
  });
}

// 修改用户
export function updateUser(data) {
  return request({
    url: '/sys-user',
    method: 'put',
    data: data
  });
}

// 删除用户
export function delUser(data) {
  return request({
    url: '/sys-user',
    method: 'delete',
    data: data
  });
}

// 用户状态修改
export function changeUserStatus(data) {
  return request({
    url: '/sys-user/status/change',
    method: 'post',
    data: data
  });
}

/**
 * 修改黑名单状态
 * @param data.blacklistStatus 黑名单状态(1:是, 0:否)
 * @param data.id 用户id
 * @auth server:sys-user:blacklist-change
 * @returns {*}
 */
export function apiSysUserBlacklistChange(data) {
  return request({
    url: '/sys-user/blacklist/change',
    method: 'post',
    data: data
  });
}

// 查询用户个人信息
export function getUserProfile(userId) {
  return request({
    url: '/user-info/sys',
    method: 'get',
    params: { userId }
  });
}

// 修改用户个人信息
export function updateUserProfile(data) {
  return request({
    url: '/user-info/sys',
    method: 'put',
    data: data
  });
}

// 重置密码
export function resetUserPassword(data) {
  return request({
    url: '/sys-user/password/reset',
    method: 'post',
    data: data
  });
}

// 解锁用户
export function unlockUser(data) {
  return request({
    url: '/sys-user/unlock',
    method: 'post',
    data: data
  });
}

// 修改密码
export function apiSysUserPasswordChange(data) {
  return request({
    url: '/sys-user/password/change',
    method: 'post',
    data: data
  });
}

// 用户密码变更(重置密码后需要变更)
export function apiSysUserPasswordAlter(data) {
  return request({
    url: '/sys-user/password/alter',
    method: 'post',
    data: data
  });
}

/**
 * 简易用户信息详情查询
 * @returns {*}
 */
export function getUserInfoSimple() {
  return request({
    url: '/user-info/simple',
    method: 'get'
  });
}

export function sysUserImport(data) {
  return request({
    url: '/sys-user/import',
    method: 'post',
    data: data,
    headers: { 'Content-Type': 'multipart/form-data' }
  });
}

export function apiSysUserTemplate(data) {
  return request({
    url: '/sys-user/template',
    method: 'post',
    data: data,
    responseType: 'blob'
  });
}

export function apiSysUserExport(data) {
  return request({
    url: '/sys-user/export',
    method: 'post',
    data,
    responseType: 'blob'
  });
}

/**
 * 地区树形标签查询(用于用户设置中的可选地区勾选)
 */
export function apiGetSysUserMgmtDeptTreeLabel() {
  return request({
    url: '/sys-user/mgmt/dept/tree-label',
    method: 'get'
  });
}

/**
 * 地区标签查询(用于用户设置中的可选地区勾选)
 */
export function apiGetSysUserMgmtOrgLabel(deptId) {
  return request({
    url: '/sys-user/mgmt/org/label',
    method: 'get',
    params: { deptId }
  });
}

/**
 * 角色标签查询(用于用户设置中的可选角色勾选)
 * @param params.deptId
 * @param params.orgId
 */
export function apiGetSysUserMgmtRoleLabel(params) {
  return request({
    url: '/sys-user/mgmt/role/label',
    method: 'get',
    params: params
  });
}

/**
 * 角色标签查询
 */
export function apiGetSysUserRoleLabel() {
  return request({
    url: '/sys-user/role/label',
    method: 'get'
  });
}

/**
 * 忘记密码变更(数据加密)
 */
export function apiSysUserPasswordForget(data) {
  const encryptData = handleEncryptData(JSON.stringify(data) + '#@#@#' + $moment().format('YYYYMMDDHHmmss'));
  return request({
    url: '/sys-user/password/forget',
    method: 'post',
    data: { data: encryptData }
  });
}
