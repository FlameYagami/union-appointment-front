/**
 * config中的部分配置由vue.config.js读取，本质是node，故不可使用window等浏览器对象
 */
import network from './net.config.js';
import setting from './setting.config.js';
import theme from './theme.config.js';

export default {
  ...setting,
  ...theme,
  ...network
};
