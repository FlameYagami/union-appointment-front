// 注册方法
import request from '@/utils/network/request.js';

/**
 * 注册
 * @param data.company - 单位名称
 * @param data.creditCode - 统一社会信用代码
 * @param data.idcard - 身证件敏感信息
 * @param data.nickname - 姓名
 * @param data.password - 密码
 * @param data.telephone - 手机号
 * @param data.userType - 用户类型(1:管理员, 2:普通用户)
 * @param data.username - 账号
 * @returns {*}
 */
export function register(data) {
  return request({
    url: '/sys-register/register',
    headers: {
      isToken: false
    },
    method: 'post',
    data: data
  });
}

/**
 * 注册状态查询
 * @param params.idcard  身份证
 * @param params.telephone  手机号
 * @param params.username  账号
 * @returns {*}
 */
export function getSysUserRegisterRegisterStatus(params) {
  return request({
    url: '/sys-register/register-status',
    headers: {
      isToken: false
    },
    method: 'get',
    params
  });
}

/**
 * 审核用户注册
 * @param data.id  主键id(userInfoId)
 * @param data.remark  备注
 * @param data.reviewResult  审核结果(1:通过, 0:驳回)
 * @returns {*}
 */
export function sysUserRegisterReview(data) {
  return request({
    url: '/sys-register/review',
    method: 'put',
    data: data
  });
}

/**
 * 用户注册分页查询
 * @param params.nickname    姓名
 * @param params.telephone  手机号
 * @param params.username    账号
 * @param params.reviewStatus    账号
 * @param params.pageNum      分页页数
 * @param params.pageSize      分页大小
 * @param params.startTime    开始日期
 * @param params.endTime      结束日期
 * @returns {*}
 */
export function getSysUserRegisterPage(params) {
  return request({
    url: '/sys-register/page',
    method: 'get',
    params
  });
}

/**
 * 用户注册查询详情
 * @param id 用户注册id
 * @returns {*}
 */
export function getSysUserRegister(id) {
  return request({
    url: '/sys-register',
    method: 'get',
    params: { id }
  });
}
