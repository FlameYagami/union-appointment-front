/** 密码允许的特殊字符 */
export const passwordSpecialChar = '@$~#^!%*?&|+=_,.-';
/** * 密码正则表达式 */
export const passwordRegExp = RegExp(
  `^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[${passwordSpecialChar}])[A-Za-z\\d${passwordSpecialChar}]{8,16}$`
);

/**
 * 验证密码
 */
export function checkPassword(rule, value, cb) {
  if (!value) return cb(new Error('密码不能为空'));
  if (passwordRegExp.test(value)) return cb();
  cb(new Error(`密码必须由数字、大小写字母、特殊字符组合,请输入8-16位`));
}

/**
 * 校验身份证
 */
export function verifyIDCard(idCard) {
  const _IDRe18 = /^([1-6][1-9]|50)\d{4}(18|19|20)\d{2}((0[1-9])|10|11|12)(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/;
  const _IDre15 = /^([1-6][1-9]|50)\d{4}\d{2}((0[1-9])|10|11|12)(([0-2][1-9])|10|20|30|31)\d{3}$/;
  return _IDRe18.test(idCard) || _IDre15.test(idCard);
}

export const telephoneRegExp = new RegExp('^1[3-9][0-9]\\d{8}$');
export const landlineRegExp = new RegExp(/^0\d{2,3}-?\d{7,8}(-\d{1,4})?$/);
export function validateTelephone(telephone) {
  return telephoneRegExp.test(telephone);
}

/**
 * 判断url是否是http或https
 * @param {string} path
 * @returns {Boolean}
 */
export function isHttp(path) {
  return path.startsWith('http://') || path.startsWith('https://');
}

/**
 * 判断path是否为外链
 * @param {string} path
 * @returns {Boolean}
 */
export function isExternal(path) {
  return /^(https?:|mailto:|tel:)/.test(path);
}

/**
 * 判断path 是否为base64
 * @param path
 * @returns {boolean}
 */
export function isBase64(path) {
  return /^data:.*;base64/.test(path);
}

/**
 * 判断path 是否为blob url
 * @param path
 * @returns {boolean}
 */
export function isBlobUrl(path) {
  return /^blob:/.test(path);
}

/**
 * @param {string} str
 * @returns {Boolean}
 */
export function validUsername(str) {
  const valid_map = ['admin', 'editor'];
  return valid_map.indexOf(str.trim()) >= 0;
}

/**
 * @param {string} url
 * @returns {Boolean}
 */
export function validURL(url) {
  const reg =
    /^(https?|ftp):\/\/([a-zA-Z0-9.-]+(:[a-zA-Z0-9.&%$-]+)*@)*((25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9][0-9]?)(\.(25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9]?[0-9])){3}|([a-zA-Z0-9-]+\.)*[a-zA-Z0-9-]+\.(com|edu|gov|int|mil|net|org|biz|arpa|info|name|pro|aero|coop|museum|[a-zA-Z]{2}))(:[0-9]+)*(\/($|[a-zA-Z0-9.,?'\\+&%$#=~_-]+))*$/;
  return reg.test(url);
}

/**
 * @param {string} str
 * @returns {Boolean}
 */
export function validLowerCase(str) {
  const reg = /^[a-z]+$/;
  return reg.test(str);
}

/**
 * @param {string} str
 * @returns {Boolean}
 */
export function validUpperCase(str) {
  const reg = /^[A-Z]+$/;
  return reg.test(str);
}

/**
 * @param {string} str
 * @returns {Boolean}
 */
export function validAlphabets(str) {
  const reg = /^[A-Za-z]+$/;
  return reg.test(str);
}

/**
 * @param {string} email
 * @returns {Boolean}
 */
export function validEmail(email) {
  const reg =
    /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  return reg.test(email);
}

/**
 * @param {string} str
 * @returns {Boolean}
 */
export function isString(str) {
  return typeof str === 'string' || str instanceof String;
}

/**
 * @param {Array} arg
 * @returns {Boolean}
 */
export function isArray(arg) {
  if (typeof Array.isArray === 'undefined') {
    return Object.prototype.toString.call(arg) === '[object Array]';
  }
  return Array.isArray(arg);
}

/**
 * @param obj
 * @returns {boolean}
 */
export function isObjectBy(obj) {
  return Object.prototype.toString.call(obj) === '[object Object]';
}

/**
 * 多表单校验
 * @param refs {Array}
 * @param refs.ref form绑定的refs
 * @param refs.data form对应的参数
 */
export function multiFormValidation(refs) {
  const refsArr = refs.map((item) => {
    return new Promise((resolve, reject) => {
      item.ref.validate((valid) => {
        valid ? resolve(item.data) : reject(item.data);
      });
    });
  });
  return Promise.all(refsArr);
}

/**
 * @description 判断是否为json
 * @param value
 * @returns {boolean}
 */
export function isJson(value) {
  if (typeof value === 'string') {
    try {
      const obj = JSON.parse(value);
      return !!(typeof obj === 'object' && obj);
    } catch (e) {
      return false;
    }
  }
  return false;
}

/**
 * @description 判断是否是手机号
 * @param value
 * @returns {boolean}
 */
export function isPhone(value) {
  const reg = /^1\d{10}$/;
  return reg.test(value);
}
