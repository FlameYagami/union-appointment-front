// import request from '@/utils/network/request.js';

export function apiGetSysInfoTime() {
  return Promise.resolve({ data: Date.now() });
  // return request({
  //   url: '/sys-info/time',
  //   method: 'get',
  //   params: { t: Date.now() }
  // });
}
