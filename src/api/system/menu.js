import request from '@/utils/network/request.js';

// 查询菜单列表
export function listMenu(query) {
  return request({
    url: '/sys-menu/tree',
    method: 'get',
    params: query
  });
}

// 查询菜单树形结构标签
export function listTeeLabelMenu() {
  return request({
    url: '/sys-menu/tree-label',
    method: 'get'
  });
}

// 查询菜单详细
export function getMenu(query) {
  return request({
    url: '/sys-menu',
    method: 'get',
    params: query
  });
}

// 查询菜单下拉树结构
export function treeselect() {
  return request({
    url: '/sys-menu/tree',
    method: 'get'
  });
}

// 根据角色ID查询菜单下拉树结构
export function roleMenuTreeselect(query) {
  return request({
    url: '/sys-menu/roleMenuTreeselect',
    method: 'get',
    params: query
  });
}

// 新增菜单
export function addMenu(data) {
  return request({
    url: '/sys-menu',
    method: 'post',
    data: data
  });
}

// 修改菜单
export function updateMenu(data) {
  return request({
    url: '/sys-menu',
    method: 'put',
    data: data
  });
}

// 删除菜单
export function delMenu(data) {
  return request({
    url: '/sys-menu',
    method: 'delete',
    data: data
  });
}

// 刷新菜单缓存
export function refreshMenuCache() {
  return request({
    url: '/sys-menu/refresh-cache',
    method: 'post'
  });
}
