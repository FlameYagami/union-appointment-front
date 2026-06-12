/**
 * v-isRole 角色权限处理
 */

import { ROLE_CODING } from '@/meta/system.js';
import useUserStore from '@/store/modules/user.js';

export default {
  mounted(el, binding) {
    const { value } = binding;
    const curRoleCode = useUserStore().curRoleCode;

    if (value && value instanceof Array && value.length > 0) {
      const isRole = ROLE_CODING.SUPER_ADMIN.code === curRoleCode || value.includes(curRoleCode);

      if (!isRole) {
        el.parentNode && el.parentNode.removeChild(el);
      }
    } else {
      throw new Error(`请设置角色权限标签值`);
    }
  }
};
