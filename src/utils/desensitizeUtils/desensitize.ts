/**
 * 通用脱敏函数
 * @param str - 原始字符串
 * @param front - 保留前几位
 * @param end - 保留后几位
 * @param mask - 替换符号（默认 "*"）
 * @returns 脱敏后的字符串
 */
function desensitize(str: string, front = 1, end = 0, mask = '*'): string {
  if (!str) return '';
  const len = str.length;

  if (front + end >= len) return str;

  const start = str.slice(0, front);
  const finish = str.slice(len - end);
  const masked = mask.repeat(len - front - end);

  return start + masked + finish;
}

/**
 * 常用场景脱敏方法
 */
const desensitizeMethods = {
  /** 姓名：保留第一个字 */
  name(str: string): string {
    return desensitize(str, 1, 0);
  },

  /** 手机号：保留前3后4 */
  phone(str: string): string {
    return desensitize(str, 3, 4);
  },

  /** 身份证：保留前4后4 */
  idCard(str: string): string {
    return desensitize(str, 4, 4);
  },

  /** 邮箱：保留首字母 + 域名 */
  email(str: string): string {
    if (!str) return '';
    const [name, domain] = str.split('@');
    if (!domain) return str;
    return desensitize(name, 1, 0) + '@' + domain;
  },

  /** 银行卡：保留前4后4 */
  bankCard(str: string): string {
    return desensitize(str, 4, 4);
  }
};

export default {
  ...desensitizeMethods,
  desensitize
};
