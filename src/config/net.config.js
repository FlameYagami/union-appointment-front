const env = import.meta.env;

/**
 * 当前为开发环境
 * @type {boolean}
 */
export const isDevelopment = env.VITE_APP_ENV === 'development';

/**
 * 当前为生产环境
 * @type {boolean}
 */
export const isProduction = env.VITE_APP_ENV === 'production';

/**
 * 当前为测试环境
 * @type {boolean}
 */
export const isStaging = env.VITE_APP_ENV === 'staging';

/**
 * 当前命令是打包
 * @type {boolean}
 */
export const commandIsBuild = __APP_IS_BUILD__;

/**
 * 当前命令是运行开发服务器
 * @type {boolean}
 */
export const commandIsServe = __APP_IS_SERVE__;

const commandText = commandIsBuild ? 'build' : commandIsServe ? 'serve' : 'base';

/**
 * 后台服务地址
 * @type {any|string}
 */
export const BaseURL = env.VITE_APP_REQUEST_URL || '';

/**
 * 基础文件路径
 */
export const BaseFileURL =
  (env[`VITE_APP_${commandText.toUpperCase()}_FILE_URL`] || location.origin) + env.VITE_APP_BASE_FILE_API;
/**
 * 网络配置
 */
export default {
  /* 加密白名單 */
  encryptWhiteList: [
    /* 登录接口 */
    '/sys-login/login',
    /* 注册接口 */
    '/sys-register/register',
    /* 注册状态查询接口 */
    '/sys-register/register-status',
    /* 滑动验证获取 */
    '/captcha/get',
    /* 滑动验证校验 */
    '/captcha/check'
  ],
  /**
   * 行为验证码返回code
   */
  verCode: ['6110', '6111', '6202', '10101', '10102', '10103', '10104', '10105', '10106', '10107'],
  /**
   * 请求loading白名单
   */
  requiredLoadingWhiteList: [],
  /**
   * 请求loading延时(ms)
   */
  requiredLoadingDelay: 500,
  /**
   * 请求loading延时(ms)
   */
  requiredLoadingCancelButtonDelay: 10000,
  /**
   * 重复提交间隔时间(ms)，小于此时间视为重复提交
   */
  requestRepeatSubmitInterval: 1000
};
