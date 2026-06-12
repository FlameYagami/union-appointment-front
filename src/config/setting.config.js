/**
 * @description 导出通用配置
 */
export default {
  /**
   * 标题，此项修改后需要重启项目
   */
  title: import.meta.env.VITE_APP_TITLE,
  /**
   * 标题分隔符
   */
  titleSeparator: ' - ',
  /**
   * 标题是否反转
   * 如果为false: "page - title"
   * 如果为true : "title - page"
   */
  titleReverse: false,
  /**
   * copyright可随意修改
   */
  copyright: '',
  /**
   * 缓存路由的最大数量
   */
  keepAliveMaxNum: 20,
  /**
   * 加载时显示文字
   */
  loadingText: '正在加载中...',
  /**
   * 缓存 存储位置localStorage sessionStorage cookie
   */
  storageCatch: 'localStorage',
  /**
   * token失效回退到登录页时是否记录本次的路由（是否记录当前tab页）
   */
  recordRoute: false,
  /**
   * 是否开启logo，不显示时设置false，请填写src/assets/icon路径下的图标名称
   */
  logo: 'logo',
  /**
   * 语言类型zh、en
   */
  i18n: 'zh',
  /**
   * vertical column comprehensive common布局时是否只保持一个子菜单的展开
   */
  uniqueOpened: false,
  /**
   * vertical column comprehensive common布局时默认展开的菜单path，使用逗号隔开建议只展开一个，true全部展开，false/[]不展开
   */
  defaultOpeneds: [],
  /**
   * 分栏布局和综合布局时，是否点击一级菜单默认开启二级菜单(默认第一个，可通过redirect自定义)
   */
  openFirstMenu: false,
  /**
   * tab 标题分隔符
   */
  tabTitleSeparator: ' - ',
  /**
   * 启用忘记密码
   */
  enableForgotPassword: false
};
