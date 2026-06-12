import FileSaver from 'file-saver';
import * as XLSX from 'xlsx';

import { BaseFileURL } from '@/config/net.config.js';
import { $moment } from '@/plugin/tool.js';
import { verifyIDCard } from '@/utils/validate.js';

// 过滤掉为空为null的数据
export function removeEmptyValues(obj) {
  return Object.keys(obj).reduce((acc, key) => {
    if (
      obj[key] !== '' &&
      obj[key] !== null &&
      obj[key] !== undefined &&
      !(typeof obj[key] === 'object' && Object.keys(obj[key]).length === 0)
    ) {
      acc[key] = obj[key];
    }
    return acc;
  }, {});
}

/**
 * @returns {number} the byte length of an utf8 string
 * @param str
 */
export function byteLength(str) {
  let s = str.length;
  for (let i = str.length - 1; i >= 0; i--) {
    const code = str.charCodeAt(i);
    if (code > 0x7f && code <= 0x7ff) {
      s++;
    } else if (code > 0x7ff && code <= 0xffff) s += 2;
    if (code >= 0xdc00 && code <= 0xdfff) i--;
  }
  return s;
}

/**
 * Merges two objects, giving the last one precedence
 * @param {Object} target
 * @param {(Object|Array)} source
 * @returns {Object}
 */
export function objectMerge(target, source) {
  const targetObj = typeof target !== 'object' ? {} : target;
  if (Array.isArray(source)) {
    return source.slice();
  }
  Object.keys(source).forEach((property) => {
    const sourceProperty = source[property];
    if (typeof sourceProperty === 'object') {
      targetObj[property] = objectMerge(targetObj[property], sourceProperty);
    } else {
      targetObj[property] = sourceProperty;
    }
  });
  return targetObj;
}

/**
 * @param {HTMLElement} element
 * @param {string} className
 */
export function toggleClass(element, className) {
  if (!element || !className) {
    return;
  }
  let classString = element.className;
  const nameIndex = classString.indexOf(className);
  if (nameIndex === -1) {
    classString += '' + className;
  } else {
    classString = classString.substr(0, nameIndex) + classString.substr(nameIndex + className.length);
  }
  element.className = classString;
}

/**
 * Check if an element has a class
 * @param ele
 * @param {string} cls
 * @returns {boolean}
 */
export function hasClass(ele, cls) {
  return !!ele.className.match(new RegExp('(\\s|^)' + cls + '(\\s|$)'));
}

/**
 * Add class to element
 * @param {HTMLElement} ele
 * @param {string} cls
 */
export function addClass(ele, cls) {
  if (!hasClass(ele, cls)) ele.className += ' ' + cls;
}

/**
 * Remove class from element
 * @param {HTMLElement} ele
 * @param {string} cls
 */
export function removeClass(ele, cls) {
  if (hasClass(ele, cls)) {
    const reg = new RegExp('(\\s|^)' + cls + '(\\s|$)');
    ele.className = ele.className.replace(reg, ' ');
  }
}

export function makeMap(str, expectsLowerCase) {
  const map = Object.create(null);
  const list = str.split(',');
  for (let i = 0; i < list.length; i++) {
    map[list[i]] = true;
  }
  return expectsLowerCase ? (val) => map[val.toLowerCase()] : (val) => map[val];
}

/**
 * 转驼峰
 * @param str
 * @param upperCaseFirst
 * @returns {string}
 */
export function toCamelCase(str, upperCaseFirst) {
  const result = str
    ?.split('/:')?.[0]
    ?.replace(/[A-Z]/g, (match, ...reset) => (reset[0] > 1 ? '-' + match : match)) /* 处理有大写字母的情况 */
    ?.toLowerCase()
    ?.replace(/([-_\/])+([a-z])/g, (match, ...reset) => (reset[2] === 0 ? reset[1] : reset[1].toUpperCase()));

  return upperCaseFirst && result ? result.charAt(0).toUpperCase() + result.slice(1) : result;
}

/**
 * 驼峰转连字符
 * @param {string} str
 * @param {string?} separator 分隔符
 * @returns {string}
 */
export function camelToKebab(str, separator = '-') {
  return str
    .replace(/([a-z0-9])([A-Z])/g, `$1${separator}$2`) // 处理小写字母与大写字母之间的情况
    .replace(/([a-zA-Z])([A-Z]{2,})/g, `$1${separator}$2`) // 处理多个大写字母连续的情况
    .toLowerCase();
}

/**
 * 修改对象属性名
 * @param param 对象
 * @param keys {Object} 'oldKey: newKey'
 */
export function updateObjName(param, keys = {}) {
  const oldKeys = Object.keys(keys);
  const newKeys = Object.values(keys);
  return Object.keys({ ...param }).reduce((acc, key) => {
    const index = oldKeys.indexOf(key);
    if (index > -1) {
      acc[newKeys[index]] = param[oldKeys[index]];
    } else {
      acc[key] = param[key];
    }
    return acc;
  }, {});
}

/**
 * 数组去重（一维数组）
 * @param a
 * @param b
 * @returns {*[]}
 */
export function deduplication(a, b = []) {
  const arr = a.concat(b);
  const result = [];
  const obj = {};
  for (const i of arr) {
    if (!obj[i]) {
      result.push(i);
      obj[i] = 1;
    }
  }
  return result;
}

// 生成固定位数随机字符串
export function randomString(strDigits) {
  const digits = strDigits || 32;
  const rawStr = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const rawStrLen = rawStr.length;
  let result = '';
  for (let i = 0; i < digits; i++) {
    result += rawStr.charAt(Math.floor(Math.random() * rawStrLen));
  }
  return result;
}

/**
 * 导出xls 文件
 * @param document
 * @param tableId
 * @param fileName
 */
export const tableToExcel = (document, tableId, fileName) => {
  // 解决生成重复数据-因为使用fixed属性
  const fix = document.querySelector('.el-table__fixed');
  let wb;
  if (fix) {
    /* 从表生成工作簿对象 */
    wb = XLSX.utils.table_to_book(document.querySelector('#' + tableId).removeChild(fix), { raw: true });
    document.querySelector('#' + tableId, { raw: true }).appendChild(fix);
  } else {
    wb = XLSX.utils.table_to_book(document.querySelector('#' + tableId), { raw: true });
  }
  /* 获取二进制字符串作为输出 */
  const wbout = XLSX.write(wb, {
    bookType: 'xlsx',
    bookSST: true,
    type: 'array'
  });
  try {
    FileSaver.saveAs(
      // Blob 对象表示一个不可变、原始数据的类文件对象。
      // Blob 表示的不一定是JavaScript原生格式的数据。
      // File 接口基于Blob，继承了 blob 的功能并将其扩展使其支持用户系统上的文件。
      // 返回一个新创建的 Blob 对象，其内容由参数中给定的数组串联组成。
      new Blob([wbout], { type: 'application/octet-stream' }), // 设置导出文件名称
      fileName + '.xlsx'
    );
  } catch (e) {
    if (typeof console !== 'undefined') console.error(e, wbout);
  }
  return wbout;
};

// 验证是否为blob格式
export async function blobValidate(data) {
  try {
    const text = await data.text();
    JSON.parse(text);
    return false;
  } catch (error) {
    return true;
  }
}

/**
 * 获取身份证号码信息
 * @param idCard - 身份证号码
 * @returns {{gender: string, birth: string, age: number}}
 */
export const analysisIdCardInfo = (idCard) => {
  if (!verifyIDCard(idCard)) return {};
  const birth = idCard.substring(6, 10) + '-' + idCard.substring(10, 12) + '-' + idCard.substring(12, 14);
  const gender = parseInt(idCard.slice(-2, -1)) % 2 === 1 ? '1' : '2';
  /* 计算年龄 生日第二天才加一岁 */
  const age = getAgeByBirth(birth);

  return {
    birth,
    gender,
    age
  };
};

/**
 * 计算年龄
 * @param birth - 出生日期
 * @param target - 目标日期
 * @returns {number}
 */
export function getAgeByBirth(birth, target = null) {
  /* 计算年龄 生日第二天才加一岁 */
  return $moment(target).diff($moment(birth).add(1, 'day'), 'years');
}

/**
 * 转换为数字类型
 * @param {any} val
 * @param {number|undefined} defaultValue
 * @returns {number|undefined}
 */
export const convertNumber = (val, defaultValue = undefined) => {
  /* 不是NaN的数字类型 直接返回 */
  if (typeof val === 'number' && !Number.isNaN(val)) return val;
  /* 纯数字的字符串 返回数字 */
  if (typeof val === 'string' && !!val && typeof +val === 'number') return +val;
  return defaultValue;
};

export const formatCreateBy = (row, usernameAlias = 'creatorUsername', nicknameAlias = 'creatorNickname') => {
  return row[nicknameAlias] && row[usernameAlias]
    ? `${row[nicknameAlias]}[${row[usernameAlias]}]`
    : !row[usernameAlias]
      ? row[nicknameAlias]
      : '';
};

const spliceFilePath_reg = new RegExp('^/files/');
const spliceFilePath_reg2 = new RegExp('^/', 'g');

/**
 * 拼接文件路径
 * @param filePath
 */
export function spliceFilePath(filePath) {
  let url;
  if (spliceFilePath_reg.test(filePath)) {
    url = filePath.replace(spliceFilePath_reg, BaseFileURL);
  } else {
    url = spliceFilePath_reg2.test(filePath)
      ? filePath.replace(spliceFilePath_reg2, BaseFileURL)
      : BaseFileURL + filePath;
  }

  return url;
}

/**
 * 获取动态资源路径
 * @param {string} path - 资源在 assets 文件夹下的相对路径 (例如: 'images/logo.png')
 * @returns {string} - 处理后的资源 URL
 */
export const getAssetUrl = (path) => {
  // 这里的相对路径基准取决于你 utils 文件的位置
  return new URL(`../assets/images/${path}`, import.meta.url).href;
};
