/*
 * @Author: LiYuanGang
 * @Date: 2024-05-26 16:18:53
 * @LastEditors: LiYuanGang
 * @LastEditTime: 2024-05-26 21:52:41
 * @Description: desc
 */
import pageHandlebars from 'handlebars';

import { handleReadFile, handleWriteFile } from '#file-server/utils/fileHelpers.js';
import { pathResolve } from '#scripts/utils/pathHelpers.js';

const helpers = [
  {
    name: 'isEqual',
    fn: (a, b) => a === b
  },
  {
    name: 'isAnd',
    fn: (a, b) => a && b
  },
  {
    name: 'isOr',
    fn: (a, b) => a || b
  },
  {
    name: 'hasVal',
    fn: (val) => !(val === null || val === undefined || val === '')
  },
  {
    name: 'hasBtn',
    fn: (type, arr1, arr2) => {
      if (!!arr1 && !arr2) {
        return arr1.some((item) => item.type === type);
      }
      if (!!arr1 && !!arr2) {
        return arr1.some((item) => item.type === type) || arr2.some((item) => item.type === type);
      }
    }
  },
  {
    name: 'arrayIncludes',
    fn: (arr, key, val) => arr.find((item) => item[key] === val)
  },
  {
    name: 'arrayJoin',
    /**
     * 数组拼接
     * @param arr
     * @param interval 间隔符 默认 `,`
     * @param twinDrawn 双引号 默认true  true-`"` false-`'`
     * @returns {*}
     */
    fn: (arr, interval, twinDrawn = true) => {
      const draw = twinDrawn === null ? '' : twinDrawn ? `"` : `'`;
      return arr.map((str) => draw + str + draw).join(interval || ', ');
    }
  },
  {
    name: 'getQueryParams',
    fn: (arr) => arr.map((item) => `/** ${item.label} **/\n${item.field}: ${item.fieldDefaultValue}`).join(',\n')
  },
  {
    name: 'getColumns',
    fn: (arr) =>
      arr
        .map((item) => {
          let result = `{label: "${item.label}", prop: "${item.field}", minWidth: 120}`;
          if (item.isDetailField)
            result = `{label: "${item.label}", prop: "${item.field}", minWidth: 120, clickHandler: handleView}`;
          return result;
        })
        .join(',\n')
  }
];

async function run(dir, data, isCovered) {
  helpers.forEach((helper) => pageHandlebars.registerHelper(helper.name, helper.fn));
  const filePath = dir;
  const temPath = pathResolve(import.meta.url, '../template/page.hbs');
  const temStr = await handleReadFile(temPath);
  const template = pageHandlebars.compile(temStr);
  const templateStr = template(data);
  return await handleWriteFile(filePath, templateStr, isCovered);
}

export default run;
