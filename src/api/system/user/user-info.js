import request from '@/utils/network/request.js';

/**
 * 发送短信验证码
 * @param {string} data.telephone - 	手机号
 * @param {string} data.type 类型(10:修改密码)
 * @returns {*}
 */
export function apiUserInfoSmsCode(data) {
  return request({
    url: '/user-info/sms-code',
    method: 'post',
    data: data
  });
}
