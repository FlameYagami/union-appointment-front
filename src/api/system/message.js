import request from '@/utils/network/request.js';

/**
 * 删除消息
 * @permissions server:sys-message:delete
 * @param {Array} idList - idList
 * @returns {*}
 */
export function apiDeleteSysMessage(idList) {
  return request({
    url: '/sys-message',
    method: 'delete',
    data: idList
  });
}
/**
 * 消息分页查询
 * @permissions server:sys-message:page
 * @param {String?} params.deptId - 部门id
 * @param {String?} params.endTime - 结束日期
 * @param {String?} params.msgLevel - 消息级别(1:ALL, 2:INFO, 3:WARN, 4:ERROR)
 * @param {String?} params.msgType - 消息类型(1:系统消息, 2:审核消息, 3:任务通知, 99:其他消息)
 * @param {Number} params.pageNum - 分页页数
 * @param {Number} params.pageSize - 分页大小
 * @param {String?} params.readStatus - 消息读取状态(1:已读, 0:未读)
 * @param {Boolean?} params.selfDept - 是否本级部门数据
 * @param {String?} params.startTime - 开始日期
 * @param {String?} params.title - 消息标题
 * @returns {*}
 */
export function apiGetSysMessagePage(params) {
  return request({
    url: '/sys-message/page',
    method: 'get',
    params
  });
}
/**
 * 标记消息已读
 * @permissions server:sys-message:edit
 * @param {String} id - id
 * @returns {*}
 */
export function apiSysMessageRead(id) {
  return request({
    url: '/sys-message/read',
    method: 'post',
    data: id
  });
}
/**
 * 标记所有消息已读
 * @permissions server:sys-message:edit
 * @returns {*}
 */
export function apiSysMessageReadAll() {
  return request({
    url: '/sys-message/read-all',
    method: 'post'
  });
}
/**
 * 统计未读消息
 * @permissions server:sys-message:info
 * @returns {*}
 */
export function apiGetSysMessageUnread() {
  return request({
    url: '/sys-message/unread',
    method: 'get'
  });
}
