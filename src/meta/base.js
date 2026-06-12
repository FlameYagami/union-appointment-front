import UltMeta, { Meta } from 'ult-meta';

/**
 * 数据状态
 */
class DataStatus extends UltMeta {
  ENABLE = new Meta('1', '启用');
  DEACTIVATED = new Meta('0', '停用');
}

export const DATA_STATUS = new DataStatus();

/**
 * 是否
 */
class YesOrNo extends UltMeta {
  YES = new Meta('1', '是');
  NO = new Meta('0', '否');
}

export const YES_OR_NO = new YesOrNo();

/**
 * 用户审核状态
 */
class RegisterReviewStatus extends UltMeta {
  TO_BE_REVIEWED = new Meta('2', '待审核');
  APPROVED = new Meta('3', '通过');
  REGRESSION = new Meta('4', '驳回');
}

export const REGISTER_REVIEW_STATUS = new RegisterReviewStatus();

/**
 * 黑名单状态 (对接状态)
 */
class BlackListStatus extends UltMeta {
  NON_BLACKLISTED = new Meta('0', '非黑名单');
  BLACKLIST = new Meta('1', '黑名单');
}

export const BLACK_LIST_STATUS = new BlackListStatus();
