import request from '@/utils/network/request.js';

// 获取活动预约统计数据
export function getActivityStats(params) {
  return request({
    url: '/activity/stats',
    method: 'get',
    params
  });
}
