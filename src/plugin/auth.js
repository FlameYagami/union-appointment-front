import { ROLE_CODING, USER_ID } from '@/meta/system.js';
import useUserStore from '@/store/modules/user.js';

function authPermission(permission) {
  const all_permission = '*:*:*';
  const permissions = useUserStore().permissions;
  if (permission && permission.length > 0) {
    return permissions.some((v) => v === all_permission || v === permission);
  } else {
    return false;
  }
}

function authRole(roleCode) {
  const userRoleLabels = useUserStore().userRoleLabels;
  if (roleCode && roleCode.length > 0) {
    return userRoleLabels.some((v) => {
      return v.roleCode === roleCode;
    });
  } else {
    return false;
  }
}

/**
 * 验证用户是否具备某权限
 * @param {String} permission
 * @returns {boolean|boolean}
 */
export function hasPermi(permission) {
  return authPermission(permission);
}

/**
 * 验证用户是否具备某些权限（只需包含其中一个）
 * @param {String[]} permissions
 * @returns {*}
 */
export function hasPermiOne(permissions) {
  return permissions.some((item) => {
    return authPermission(item);
  });
}

/**
 * 验证用户是否具备某些权限（必须全部拥有）
 * @param {String[]} permissions
 * @returns {*}
 */
export function hasPermiAll(permissions) {
  return permissions.every((item) => {
    return authPermission(item);
  });
}

/**
 * 验证用户是否为某角色
 * @param {String} roleCode
 * @returns {boolean|boolean}
 */
export function isRole(roleCode) {
  return roleCode === useUserStore().curRoleCode;
}

/**
 * 验证用户是否为某些角色中的一个
 * @param {String[]} roleCodes
 * @returns {*}
 */
export function isRoleOne(roleCodes) {
  return roleCodes.includes(useUserStore().curRoleCode);
}

/**
 * 验证用户是否含有某些角色（必须全部拥有)
 * @param {String[]} roleCodes
 * @returns {*}
 */
export function hasRoleAll(roleCodes) {
  return roleCodes.every((roleCode) => {
    return authRole(roleCode);
  });
}

/**
 * 是否为本人（根据userId判断）
 * @param {string} userId
 * @returns {boolean}
 */
export function isMyself(userId) {
  return userId === useUserStore().userId;
}

/**
 * 是否为超管（角色判断）
 * @param {string?} roleCode
 * @returns {boolean}
 */
export function isSuperAdmin(roleCode) {
  return ROLE_CODING.SUPER_ADMIN.match(roleCode || useUserStore().curRoleCode);
}

/**
 * 是否为运维管理员（角色判断）
 * @param {string?} roleCode
 * @returns {boolean}
 */
export function isOpsAdmin(roleCode) {
  return ROLE_CODING.OPS_ADMIN.match(roleCode || useUserStore().curRoleCode);
}

/**
 * 是否为系统管理员（角色判断）
 * @param {string?} roleCode
 * @returns {boolean}
 */
export function isSystemAdmin(roleCode) {
  return ROLE_CODING.SYSTEM_ADMIN.match(roleCode || useUserStore().curRoleCode);
}

/**
 * 是否为系统角色
 * @param {string?}  roleCode
 */
export const isSystemRole = (roleCode) => {
  return [ROLE_CODING.SUPER_ADMIN.code, ROLE_CODING.SYSTEM_ADMIN.code, ROLE_CODING.OPS_ADMIN.code].includes(
    roleCode || useUserStore().curRoleCode
  );
};

/**
 * 是否为超管 （用户判断）
 * @param {string?} userId
 * @returns {boolean}
 */
export function isSuperAdminUser(userId) {
  return USER_ID.SUPER_ADMIN.match(userId || useUserStore().userId);
}

/**
 * 是否为系统用户
 * @param {string?} userId
 */
export const isSystemUser = (userId) => {
  return [USER_ID.SUPER_ADMIN.code, USER_ID.SYSTEM_ADMIN.code, USER_ID.OPS_ADMIN.code].includes(
    userId || useUserStore().userId
  );
};
