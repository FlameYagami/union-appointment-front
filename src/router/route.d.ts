/**
 * 路由记录
 */
declare interface CustomRouteRecord extends Omit<RouteRecordRaw, 'name' | 'meta' | 'children'> {
  name: string;
  meta: CustomRouteMeta;
  children?: CustomRouteRecord[];
  childrenPathList?: string[];
  parentIcon?: string;
  redirect?: string;
}

/** 路由 meta 属性 */
declare interface CustomRouteMeta {
  /** 高亮指定菜单 */
  activeMenu?: string;
  /** badge小标签(只支持子级) */
  badge?: string;
  /** 是否隐藏面包屑 */
  breadcrumbHidden?: boolean;
  /** 是否显示小圆点 */
  dot?: boolean;
  /** 动态传参路由是否新开标签页 */
  dynamicNewTab?: boolean;
  /** 是否显示在菜单中隐藏该路由(默认值：false) */
  hidden?: boolean;
  /** 图标 */
  icon?: string;
  /** 是否把当前的直接子级路由展开 */
  levelHidden?: boolean;
  /** 当前路由是否可关闭 */
  noClosable?: boolean;
  /** 是否隐藏侧边栏 */
  noColumn?: boolean;
  /** 当前路由是否不缓存(默认值：false) */
  noKeepAlive?: boolean;
  /** 当前路由是否不显示多标签页 */
  tabHidden?: boolean;
  /** 在新窗口中打开 */
  target?: '_blank' | false;
  /** 菜单、面包屑、多标签页显示的名称 */
  title?: string;
}
