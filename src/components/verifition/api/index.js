/**
 * 此处可直接引用自己项目封装好的 axios 配合后端联调
 */

import request from '@/utils/network/request.js';

//获取验证图片  以及token
export function reqGet(data) {
  return request({
    url: '/captcha/get',
    headers: {
      isToken: false
    },
    method: 'post',
    data: data
  });
}

//滑动或者点选验证
export function reqCheck(data) {
  return request({
    url: '/captcha/check',
    headers: {
      isToken: false
    },
    method: 'post',
    data: data
  });
}
