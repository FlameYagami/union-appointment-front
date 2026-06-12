import request from '@/utils/network/request.js';

// 登录方法
export function apiSysLoginLogin(data) {
  return request({
    url: '/sys-login/login',
    headers: {
      isToken: false
    },
    method: 'post',
    data: data
  });
}

// 注册方法
export function register(data) {
  return request({
    url: '/register',
    headers: {
      isToken: false
    },
    method: 'post',
    data: data
  });
}

// 获取用户权限信息
export function getSysPermission() {
  return request({
    url: '/sys-permission/permission',
    method: 'get'
  });
}

// 退出方法
export function logout() {
  return request({
    url: '/logout',
    method: 'post'
  });
}

/**
 * 获取公有配置
 */
export function apiGetPubConfig() {
  return request({
    url: '/sys-login/pub-config',
    headers: {
      isToken: false
    },
    method: 'get'
  });
}
