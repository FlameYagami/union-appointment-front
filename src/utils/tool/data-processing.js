/**
 * 数据处理相关的方法
 */

import { pick } from 'lodash';

import { isObjectBy } from '@/utils/validate.js';

/**
 * 挑选对象属性组成新对象
 * @param {object} obj - 目标对象
 * @param {string[]} attributes - 属性数组
 * @returns {object|Error}
 */
export const pickObjectAttributes = (obj, attributes) => {
  if (!isObjectBy(obj)) return new Error('obj must be an object');
  let arr = attributes;
  if (typeof attributes === 'string') {
    arr = [attributes];
  } else if (!(attributes instanceof Array)) {
    return new Error('attributes must be an Array or String');
  }
  return arr.reduce((acc, cur) => {
    acc[cur] = obj[cur];
    return acc;
  }, {});
};

/**
 * 忽略指定的对象属性
 * @param {object} obj 目标对象
 * @param {string[] | string}attributes - 要忽略的属性
 * @returns {object|Error}
 */
export const omitObjectAttributes = (obj, attributes) => {
  if (!isObjectBy(obj)) return new Error('obj must be an object');
  let arr = attributes;
  if (typeof attributes === 'string') {
    arr = [attributes];
  } else if (!(attributes instanceof Array)) {
    return new Error('attributes must be an Array or String');
  }
  return Object.keys(obj).reduce((acc, cur) => {
    if (!arr.includes(cur)) acc[cur] = obj[cur];
    return acc;
  }, {});
};

/**
 * 对数组做交集
 * @param {Array} arrays
 * @returns {*}
 */
export const intersectArrays = (arrays) => {
  if (!arrays?.length) return [];
  return arrays.reduce((acc, curr) => {
    return acc.filter((item) => curr.includes(item));
  });
};
