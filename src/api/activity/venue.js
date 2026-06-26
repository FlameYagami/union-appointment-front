import request from '@/utils/network/request.js';

// ==================== 场地管理 ====================

// 分页查询
export function pageVenue(query) {
  return request({
    url: '/activity/venue/page',
    method: 'get',
    params: query
  });
}

// 新增场地
export function addVenue(data) {
  return request({
    url: '/activity/venue',
    method: 'post',
    data: data
  });
}

// 修改场地
export function editVenue(data) {
  return request({
    url: '/activity/venue',
    method: 'put',
    data: data
  });
}

// 删除场地
export function deleteVenue(id) {
  return request({
    url: '/activity/venue',
    method: 'delete',
    params: { id }
  });
}

// 场地详情
export function findVenue(id) {
  return request({
    url: '/activity/venue',
    method: 'get',
    params: { id }
  });
}

// 修改场地状态
export function changeVenueStatus(id, enabled) {
  return request({
    url: '/activity/venue/status',
    method: 'put',
    params: { id, enabled }
  });
}

// ==================== 排期管理 ====================

// 排期分页
export function pageSchedule(query) {
  return request({
    url: '/activity/schedule/page',
    method: 'get',
    params: query
  });
}

// 新增排期
export function addSchedule(data) {
  return request({
    url: '/activity/schedule',
    method: 'post',
    data: data
  });
}

// 修改排期
export function editSchedule(data) {
  return request({
    url: '/activity/schedule',
    method: 'put',
    data: data
  });
}

// 删除排期
export function deleteSchedule(id) {
  return request({
    url: '/activity/schedule',
    method: 'delete',
    params: { id }
  });
}

// 排期详情
export function findSchedule(id) {
  return request({
    url: '/activity/schedule',
    method: 'get',
    params: { id }
  });
}

// ==================== 预约管理 ====================

// 预约分页
export function pageAppointment(query) {
  return request({
    url: '/activity/appointment/page',
    method: 'get',
    params: query
  });
}

// 新增预约
export function addAppointment(data) {
  return request({
    url: '/activity/appointment',
    method: 'post',
    data: data
  });
}

// 取消预约
export function cancelAppointment(id) {
  return request({
    url: '/activity/appointment/cancel',
    method: 'post',
    params: { id }
  });
}

// 审批预约
export function approveAppointment(data) {
  return request({
    url: '/activity/appointment/approve',
    method: 'post',
    data: data
  });
}

// 预约详情
export function findAppointment(id) {
  return request({
    url: '/activity/appointment',
    method: 'get',
    params: { id }
  });
}

// 标记违约
export function markViolated(id) {
  return request({
    url: '/activity/appointment/violate',
    method: 'post',
    params: { id }
  });
}

// ==================== 黑名单管理 ====================

// 黑名单分页
export function pageBlacklist(query) {
  return request({
    url: '/activity/blacklist/page',
    method: 'get',
    params: query
  });
}

// 加入黑名单
export function addBlacklist(data) {
  return request({
    url: '/activity/blacklist',
    method: 'post',
    data: data
  });
}

// 解除黑名单
export function unblockBlacklist(id) {
  return request({
    url: '/activity/blacklist/unblock',
    method: 'post',
    params: { id }
  });
}

// 黑名单详情
export function findBlacklist(id) {
  return request({
    url: '/activity/blacklist',
    method: 'get',
    params: { id }
  });
}
