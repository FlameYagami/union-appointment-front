import { $moment } from '@/plugin/tool.js';
import { isArray, isObjectBy } from '@/utils/validate.js';

/**
 * 防抖处理
 * @param fn {Function} 回调函数
 * @param [delay] {Number | null} 防抖处理时长
 * @param [immediate] {Boolean=false} 是否立即执行
 * @param [callback] - 快速触发的回调
 * @returns {(function(...[*]): void)}
 */
export function debounceHandler(fn, delay, immediate, callback) {
  const timeDelay = !delay && delay !== 0 ? 1000 : delay;
  let timer;
  const that = this;

  return function (...arg) {
    // 每次调用时 先清除计时器
    clearTimeout(timer);

    if (immediate && !timer) {
      fn.apply(that, arg);
    } else {
      callback instanceof Function && callback();
    }

    timer = setTimeout(() => {
      clearTimeout(timer);
      timer = null;
      if (!immediate) {
        fn.apply(that, arg);
      }
    }, timeDelay);
  };
}

/**
 * 节流处理
 * @param fn {Function} 回调函数
 * @param [delay] {Number | null} 节流处理时长
 * @param [delayed] {Boolean=false}  是否延时执行
 * @returns {(function(...[*]): void)}
 */
export function throttleHandler(fn, delay, delayed) {
  const timeDelay = !delay && delay !== 0 ? 1000 : delay;
  let timer;
  const that = this;

  return function (...arg) {
    if (!timer) {
      if (!delayed) {
        fn.apply(that, arg);
      }

      timer = setTimeout(() => {
        clearTimeout(timer);
        timer = null;
        if (delayed) {
          fn.apply(that, arg);
        }
      }, timeDelay);
    }
  };
}

/**
 * 给定一个精度值，计算某一项在一串数据中占据的百分比，确保百分比总和是1（100%）
 * 使用最大余额法
 * 数据值列表：[2, 4, 3]
 * 精度：2（代表百分数的值最多保留2位小数）
 * 期望结果: [ 22.22, 44.45, 33.33 ]
 * @param {Array} valueList a list of all data 一列数据
 * @param {number} idx index of the data to be processed in valueList 索引值（数组下标）
 * @param {number} precision integer number showing digits of precision 精度值
 * @return {number} percent ranging from 0 to 100 返回百分比从0到100
 */
function getPercentWithPrecision(valueList, idx, precision) {
  if (!valueList[idx]) return 0;

  const sum = valueList.reduce((acc, val) => acc + (isNaN(val) ? 0 : val), 0);
  if (sum === 0) return 0;

  // 位数
  const digits = Math.pow(10, precision); // digits 100

  const votesPerQuota = valueList.map((val) => {
    return ((isNaN(val) ? 0 : val) / sum) * digits * 100; // 扩大比例，这样可以确保整数部分是已经确定的议席配额，小数部分是余额
  });

  // votesPerQuota [ 2222.222222222222, 4444.444444444444, 3333.333333333333 ] 每一个项获得的议席配额，整数部分是已经确定的议席配额，小数部分是余额
  const targetSeats = digits * 100; // targetSeats 10000 全部的议席

  const seats = votesPerQuota.map((votes) => Math.floor(votes));

  // seats [ 2222, 4444, 3333 ] 获取配额的整数部分
  let currentSum = seats.reduce((acc, val) => acc + val, 0);
  // 9999 表示已经配额了9999个议席，还剩下一个议席

  const remainder = votesPerQuota.map((votes, idx) => votes - seats[idx]);
  // [ 0.2222222222221717, 0.4444444444443434, 0.33333333333303017 ]得到每一项的余额

  // Has remainding votes. 如果还有剩余的坐席就继续分配
  while (currentSum < targetSeats) {
    // Find next largest remainder. 找到下一个最大的余额
    let max = Number.NEGATIVE_INFINITY;
    let maxId = null;
    for (let i = 0, len = remainder.length; i < len; ++i) {
      if (remainder[i] > max) {
        max = remainder[i];
        maxId = i;
      }
    }
    // max: 0.4444444444443434, maxId 1
    // Add a vote to max remainder.
    ++seats[maxId]; // 第二项，即4的占比的坐席增加1
    remainder[maxId] = 0;
    ++currentSum; // 总的已分配的坐席数也加1
  }
  return seats[idx] / digits;
}

export function transformParams(params, topKey = '') {
  if (isObjectBy(params) || isArray(params)) {
    return Object.keys(params)
      .reduce((acc, key) => {
        const val = params[key];
        if (val !== '' && val !== undefined && val !== null) {
          const newKey = !!topKey ? `${topKey}[${key}]` : key;
          isObjectBy(val) || isArray(val)
            ? acc.push(transformParams(val, newKey))
            : acc.push(`${encodeURIComponent(newKey)}=${encodeURIComponent(val)}`);
        }
        return acc;
      }, [])
      .filter(Boolean)
      .join('&');
  } else {
    return '';
  }
}

export function paramToStr(obj, prefix = '?', separator1 = '&', separator2 = '=') {
  if (obj instanceof Object && Object.keys(obj).length > 0) {
    return (
      prefix +
      Object.keys(obj)
        .sort((a, b) => a - b)
        .reduce((acc, cur) => `${acc}${separator1}${cur}${separator2}${obj[cur]}`, '')
        .substring(1)
    );
  } else {
    return null;
  }
}

/**
 * 判断是否有滚动条
 * @description 判断是否有滚动条
 * @param {HTMLElement?} scrollEl - 判断滚动的元素(默认为body)
 * @param {'horizontal' | 'vertical'?} direction - 滚动方向(不传 direction 则会判断两个方向)
 */
export const hasScrollbar = (scrollEl, direction) => {
  if (scrollEl && !(scrollEl instanceof HTMLElement)) {
    console.error(new TypeError('el must be an HTMLElement'));
    return false;
  }

  const el = scrollEl || document.body;

  if (direction !== undefined && typeof direction !== 'string') {
    console.error(new TypeError('direction must be an string'));
    return false;
  } else if (direction !== 'horizontal' && direction !== 'vertical') {
    console.error(new TypeError('direction must be vertical or horizontal'));
    return false;
  }

  /* 不传direction 参数 则需要判断两个方向 */
  if (!direction) {
    return hasScrollbar(el, 'horizontal') && hasScrollbar(el, 'vertical');
  }

  const scrollKey = direction === 'horizontal' ? 'scrollLeft' : 'scrollTop';
  const overflowKey = direction === 'horizontal' ? 'overflowX' : 'overflowY';
  const elStyleObj = window.getComputedStyle(el);

  let result = elStyleObj[overflowKey] !== 'hidden';

  /* 若scrollLeft 或 scrollTop不等于0 则说明有移动滚动条 */
  if (result && el[scrollKey] === 0) {
    /* 若scrollLeft  或 scrollTop 等于0, 尝试移动滚动条 */
    el[scrollKey] = 1;
    /* 若移动成功则说明有滚动条, 否则没有滚动条 */
    // result = el[scrollKey] === 1;
    result = el[scrollKey] !== 0;
    /* 恢复原位 */
    el[scrollKey] = 0;
  }
  return result;
};

/**
 * 判断文本是否溢出
 * 若要获取垂直溢出 需要将line-height 设置为 >= 1.2的值
 * @param element
 * @returns {{overflowX: boolean, overflowY: boolean, isOverflow: boolean}}
 */
export function isTextOverflow(element) {
  const style = window.getComputedStyle(element);

  // 获取元素的实际可见宽度和高度（去除内边距）
  const clientWidth = element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const clientHeight = element.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);

  // 判断是否发生溢出，并返回具体的溢出类型
  const overflowX = element.scrollWidth > clientWidth;
  const overflowY = element.scrollHeight > clientHeight;

  return {
    overflowX, // 是否水平溢出
    overflowY, // 是否垂直溢出
    isOverflow: overflowX || overflowY // 是否有溢出
  };
}

/**
 * 将平铺的数据转为树状结构
 * @param {object[]} data - 需要转换的数据
 * @param {Object} options
 * @param {string} options.keyAlias - 节点唯一键
 * @param {string} options.parentKeyAlias - 父节点唯一键
 * @param {string?} options.rootKey - 顶级节点唯一键
 * @param {boolean?} options.hasParentNode - 是否需要父节点数据
 * @returns {{treeMap: {}, treeData: *[]}}
 */
export function toTree(data, options) {
  const { rootKey, keyAlias, parentKeyAlias } = options;
  const treeMap = {};
  const roots = [];

  for (const item of data) {
    const key = item[keyAlias];
    const parentKey = item[parentKeyAlias];
    // 为父级创建节点 引用
    if (!treeMap[parentKey]) {
      treeMap[parentKey] = {
        [keyAlias]: parentKey
      };
    }

    if (treeMap[key]) {
      Object.assign(treeMap[key], {
        ...item,
        [keyAlias]: key,
        [parentKeyAlias]: parentKey,
        ...treeMap[key]
      });
    } else {
      treeMap[key] = {
        ...item,
        [keyAlias]: key,
        [parentKeyAlias]: parentKey
      };
    }

    if (options.hasParentNode) {
      treeMap[key].parent = treeMap[parentKey];
    }

    const treeItem = treeMap[key];

    if (parentKey === rootKey) {
      roots.push(treeItem);
    } else {
      if (!treeMap[parentKey]) {
        treeMap[parentKey] = { children: [] };
      }
      if (!treeMap[parentKey].children?.length) {
        treeMap[parentKey].children = [];
      }
      treeMap[parentKey].children.push(treeItem);
    }
  }

  if (!roots.length) {
    /* 未指定rootKey时, 查找顶级节点 */
    for (const k in treeMap) {
      const node = treeMap[k];
      if (!treeMap[node[parentKeyAlias]] || treeMap[node[parentKeyAlias]] === rootKey) {
        roots.push(node);
      }
    }
  }

  return {
    treeData: roots,
    treeMap
  };
}

/**
 * 将平铺数组转换为树形结构，保持与源数据的引用
 * @param {Array} items 平铺的数组数据
 * @param {Object} options 配置选项
 * @param {String?} options.keyAlias 唯一标识字段名，默认为'id'
 * @param {String?} options.parentKeyAlias 父节点标识字段名，默认为 'parentId'
 * @param {String?} options.childrenKeyAlias 子节点数组字段名，默认为 'children'
 * @param {String?} options.orderAlias 排序字段名，默认为 'null',
 * @param {String?} options.keepSourceRef 是否保持与源数据的引用关系，默认为 true,
 * @returns {{roots: *[], nodeMap: {}}} 树形结构数组、节点映射
 */
export function arrayToTree(items, options = {}) {
  const {
    keyAlias = 'id',
    parentKeyAlias = 'parentId',
    childrenAlias = 'children',
    keepSourceRef = true,
    orderAlias = null
  } = options;
  /* 用于二次遍历的列表 */
  let nodeItems = items;
  /* 创建节点映射，用于快速查找 */
  const nodeMap = {};

  /* 第一次遍历：建立映射关系 */
  if (!keepSourceRef) {
    /* 不需要保持与源数据的引用 */
    for (const item of items) {
      nodeMap[item[keyAlias]] = { ...item, [childrenAlias]: [] };
    }
    nodeItems = Object.values(nodeMap);
  } else {
    /* 需要保持与源数据的引用 */
    for (const item of items) {
      if (!item[childrenAlias]) {
        /* 为每个节点初始化子节点数组，但不改变原始引用 */
        item[childrenAlias] = [];
      }

      /* 使用ID作为键，存储对原始对象的引用 */
      nodeMap[item[keyAlias]] = item;
    }
  }

  /* 结果数组（根节点集合） */
  const roots = [];

  /* 第二次遍历：构建树形结构 */
  for (const item of nodeItems) {
    const parentId = item[parentKeyAlias];

    if (parentId === undefined || parentId === null || parentId === '') {
      /* 没有父节点ID的是根节点 */
      roots.push(item);
    } else {
      /* 有父节点ID，将当前节点添加到父节点的children数组 */
      const parentItem = nodeMap[parentId];
      if (parentItem) {
        parentItem[childrenAlias].push(item);
      } else {
        /* 父节点不存在，作为根节点处理 */
        roots.push(item);
      }
    }
  }

  /* 处理排序 */
  if (orderAlias) {
    handleTreeSort(roots, { orderAlias, childrenAlias });
  }

  return { roots, nodeMap };
}

/**
 * 将树形结构转换为平铺数组，保持与源数据的引用
 * @param {Array} tree 树形结构数据
 * @param {Object} options 配置选项
 * @param {String?} options.childrenKeyAlias 子节点数组字段名，默认为 'children'
 * @param {Function?} options.customCallback 自定义回调函数，可用于在转换过程中对节点进行处理
 * @returns {Array} 平铺的数组
 */
export function treeToArray(tree, options = {}) {
  const childrenKey = options.childrenKeyAlias || 'children';
  const customCallback = options.customCallback || ((node) => node);

  // 结果数组
  const result = [];

  // 递归函数，用于遍历树结构
  function flatten(nodes) {
    if (!nodes || !Array.isArray(nodes)) return;

    for (const node of nodes) {
      // 应用自定义回调
      const processedNode = customCallback(node);

      // 将当前节点添加到结果数组
      result.push(processedNode);

      // 递归处理子节点
      if (node[childrenKey] && Array.isArray(node[childrenKey]) && node[childrenKey].length > 0) {
        flatten(node[childrenKey]);
      }
    }
  }

  // 开始递归处理
  flatten(Array.isArray(tree) ? tree : [tree]);

  return result;
}

/**
 * 处理树形结构排序
 * @param {Array} arr 树形结构数组
 * @param {Object} options 配置选项
 * @param {Object} options.orderAlias 排序字段名，默认为 'null'
 * @param {String} options.childrenAlias 子节点数组字段名，默认为 'children'
 * @returns {void}
 */
function handleTreeSort(arr, options) {
  const { orderAlias = null, childrenAlias = 'children' } = options;
  arr.sort((a, b) => a[orderAlias] - b[orderAlias]);
  for (let i = 0; i < arr.length; i++) {
    const item = arr[i];
    if (item[childrenAlias]?.length > 0) {
      handleTreeSort(item[childrenAlias], options);
    }
  }
}

/**
 * 获取指定时间当月的开始时间和结束时间
 * @param [_date]
 * @returns {{endDate: string, startDate: string}}
 */
export const getMonthTimeRange = (_date) => {
  const date = _date ? $moment(_date) : $moment();

  return {
    startDate: date.startOf('month').format('YYYY-MM-DD 00:00:00'),
    endDate: date.endOf('month').format('YYYY-MM-DD 23:59:59')
  };
};

export function replaceAllSpaces(str) {
  if (!str) return '';
  return str.replace(/\s+/g, '');
}
