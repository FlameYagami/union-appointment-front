import request from '@/utils/network/request.js';

// 查询公告列表
export function listNotice(query) {
  return request({
    url: '/sys-notice/page',
    method: 'get',
    params: query
  });
}

// 查询公告详细
export function getNotice(query) {
  return request({
    url: '/sys-notice',
    method: 'get',
    params: query
  });
}

// 新增公告
export function addNotice(data) {
  return request({
    url: '/sys-notice',
    method: 'post',
    data: data
  });
}

// 修改公告
export function updateNotice(data) {
  return request({
    url: '/sys-notice',
    method: 'put',
    data: data
  });
}

// 删除公告
export function delNotice(data) {
  return request({
    url: '/sys-notice',
    method: 'delete',
    data: data
  });
}

// 全部门通知类型获取部门
export function getDeptLabelALL(query) {
  return request({
    url: '/sys-notice/mgmt/dept/all-label',
    method: 'get',
    params: query
  });
}

// 子部门通知类型获取部门
export function getDeptLabel(query) {
  return request({
    url: '/sys-notice/mgmt/dept/child-label',
    method: 'get',
    params: query
  });
}

// 查询用户公告列表
export function userListNotice(query) {
  return request({
    url: '/sys-notice/user/page',
    method: 'get',
    params: query
  });
}

// 查询用户公告详细
export function getUserNotice(query) {
  return request({
    url: '/sys-notice/user',
    method: 'get',
    params: query
  });
}

// 查询用户公告详细
export function uploadNotice(data) {
  return request({
    url: '/sys-notice/upload/notice',
    method: 'post',
    data: data,
    headers: { 'Content-Type': 'multipart/form-data' }
  });
}
