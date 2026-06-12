import request from '@/utils/network/request.js';

// 获取路由
export const getRouters = () => {
  return request({
    url: '/sys-permission/menu',
    method: 'get'
  });
};

/**
 * 切换角色
 * @param {string} roleId
 * @returns {*}
 */
export function apiSysPermissionRoleChange(roleId) {
  return request({
    url: '/sys-permission/role/change',
    method: 'post',
    data: { roleId }
  });
}

// 切换部门
export function deptChange(deptId) {
  return request({
    url: '/sys-permission/dept/change',
    method: 'post',
    data: { deptId }
  });
}
