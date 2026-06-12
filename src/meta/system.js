import UltMeta, { Meta } from 'ult-meta';

class MenuType extends UltMeta {
  /**
   * 目录
   */
  DIRECTORY = new Meta('1', '目录');
  /**
   * 菜单
   */
  MENU = new Meta('2', '菜单');
  /**
   * 按钮
   */
  BUTTON = new Meta('3', '按钮');
}

export const MENU_TYPE = new MenuType();

/**
 * 用户 ID
 */
class UserId extends UltMeta {
  /**
   * 超管
   */
  SUPER_ADMIN = new Meta('1000000000000000001', '超管');
  /**
   * 运维管理员
   */
  OPS_ADMIN = new Meta('1000000000000000002', '运维管理员');
  /**
   * 系统管理员
   */
  SYSTEM_ADMIN = new Meta('1000000000000000003', '系统管理员');
}

export const USER_ID = new UserId();

/**
 * 用户类型
 */
class UserType extends UltMeta {
  /**
   * 管理员
   */
  ADMIN = new Meta('1', '管理员');
  /**
   * 普通用户
   */
  NORMAL_USERS = new Meta('2', '普通用户');
}

/**
 * 用户类型
 */
export const USER_TYPE = new UserType();

class CardType extends UltMeta {
  /**
   * 身份证
   */
  ID_CARD = new Meta('01', '身份证');

  /**
   * 护照
   */
  PASSPORT = new Meta('02', '护照');

  /**
   * 其他
   */
  OTHER = new Meta('99', '其他');
}

export const CARD_TYPE = new CardType();

/**
 * 角色
 */
class RoleCoding extends UltMeta {
  /**
   * 超管
   */
  SUPER_ADMIN = new Meta('super-admin', '超管');

  /**
   * 运维管理员
   */
  OPS_ADMIN = new Meta('ops-admin', '运维管理员');

  /**
   * 系统管理员
   */
  SYSTEM_ADMIN = new Meta('system-admin', '系统管理员');
}

export const ROLE_CODING = new RoleCoding();

/**
 * 布局
 */
class Layout extends UltMeta {
  /**
   * 分栏
   */
  COLUMN = new Meta('column', '分栏');
  /**
   * 综合
   */
  COMPREHENSIVE = new Meta('comprehensive', '综合');
  /**
   * 纵向
   */
  VERTICAL = new Meta('vertical', '纵向');
  /**
   * 横向
   */
  HORIZONTAL = new Meta('horizontal', '横向');
  /**
   * 常规
   */
  COMMON = new Meta('common', '常规');
  /**
   * 浮动
   */
  FLOAT = new Meta('float', '浮动');
  /**
   * 全屏
   */
  FULL_SCREEN = new Meta('full-screen', '全屏');
}

export const LAYOUT = new Layout();

class PlatformType extends UltMeta {
  /** 管理端 **/
  ADMIN = new Meta('admin', '管理端');
  /** 用户端 **/
  USER = new Meta('user', '用户端');
}

export const PLATFORM_TYPE = new PlatformType();

/**
 * 消息级别
 */
class MsgLevel extends UltMeta {
  /**
   * 全部
   */
  ALL = new Meta('1', '全部消息');
  /**
   * 信息
   */
  INFO = new Meta('2', '信息消息');
  /**
   * 警告
   */
  WARN = new Meta('3', '警告消息');
  /**
   * 错误
   */
  ERROR = new Meta('4', '错误消息');
}

export const MSG_LEVEL = new MsgLevel();

/**
 * 消息类型
 */
class MsgType extends UltMeta {
  /**
   * 系统消息
   */
  SYSTEM = new Meta('1', '系统消息');
  /**
   * 审核消息
   */
  AUDIT = new Meta('2', '审核消息');
  /**
   * 任务通知
   */
  TASK = new Meta('3', '任务通知');
  /**
   * 其他消息
   */
  OTHER = new Meta('99', '其他消息');
}

export const MSG_TYPE = new MsgType();

/**
 * 区域类型
 */
class AreaType extends UltMeta {
  /**
   * 地区
   */
  DEPT = new Meta('1', '地区');

  /**
   * 机构
   */
  ORG = new Meta('2', '机构');
}

export const AREA_TYPE = new AreaType();
