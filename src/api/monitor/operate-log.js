import request from '@/utils/network/request.js';

// 查询操作日志列表
export function apiGetSysOperateLogPage(query) {
  return request({
    url: '/sys-operate-log/page',
    method: 'get',
    params: query
  });
}

// 查询操作日志列表 详情
export function apiGetSysOperateLog(query) {
  return request({
    url: '/sys-operate-log',
    method: 'get',
    params: query
  });
}
