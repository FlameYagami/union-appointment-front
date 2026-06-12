import request from '@/utils/network/request.js';

// 角色中用户分页查询
export function listRoleAndUser(query) {
  return request({
    url: '/sys-user-role/page',
    method: 'get',
    params: query
  });
}

// 用户分页查询
export function listUser(query) {
  return request({
    url: '/sys-user-role/user/page',
    method: 'get',
    params: query
  });
}

// 新增用户组
export function addRoleUser(data) {
  return request({
    url: '/sys-user-role',
    method: 'post',
    data: data
  });
}

// 删除用户组
export function delRoleUser(data) {
  return request({
    url: '/sys-user-role',
    method: 'delete',
    data: data
  });
}
