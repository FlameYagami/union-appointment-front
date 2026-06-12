import request from '@/utils/network/request.js';

// 查询公告列表
export function listOpenConfig(query) {
  return request({
    url: '/sys-open-config/page',
    method: 'get',
    params: query
  });
}

// 查询公告详细
export function getOpenConfig(query) {
  return request({
    url: '/sys-open-config',
    method: 'get',
    params: query
  });
}

// 新增公告
export function addOpenConfig(data) {
  return request({
    url: '/sys-open-config',
    method: 'post',
    data: data
  });
}

// 修改公告
export function updateOpenConfig(data) {
  return request({
    url: '/sys-open-config',
    method: 'put',
    data: data
  });
}

// 删除公告
export function delOpenConfig(data) {
  return request({
    url: '/sys-open-config',
    method: 'delete',
    data: data
  });
}

// 部门树形结构标签查询(用于厂商设置中的可选部门勾选)
export function listDeptTreeLabel() {
  return request({
    url: '/sys-open-config/mgmt/dept/tree-label',
    method: 'get'
  });
}

// 角色标签查询(用于厂商设置中的可选角色勾选)
export function listOpenRoleLabel() {
  return request({
    url: '/sys-open-config/mgmt/role/label',
    method: 'get'
  });
}

// 状态修改
export function changeKeyStatus(id, dataStatus) {
  const data = {
    id: id,
    dataStatus: dataStatus
  };
  return request({
    url: '/sys-open-config/status/change',
    method: 'post',
    data: data
  });
}

// 重置秘钥
export function resetKeyGenerate(data) {
  return request({
    url: '/sys-open-config/key/generate',
    method: 'post',
    data: data
  });
}
