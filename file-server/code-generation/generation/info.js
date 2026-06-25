import formHandlebars from 'handlebars';

import { handleReadFile, handleWriteFile } from '#file-server/utils/fileHelpers.js';
import { pathResolve } from '#scripts/utils/pathHelpers.js';

const helpers = [
  {
    name: 'isEqual',
    fn: (a, b) => a === b
  },
  {
    name: 'hasBtn',
    fn: (type, arr1, arr2) => {
      if (!!arr1 && !arr2) return arr1.some((item) => item.type === type);
      if (!!arr1 && !!arr2) return arr1.some((item) => item.type === type) || arr2.some((item) => item.type === type);
    }
  },
  {
    name: 'hasVal',
    fn: (val) => !(val === null || val === undefined || val === '')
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
    name: 'getFromModel',
    fn: (arr) => arr.map((item) => `/** ${item.label} **/\n${item.field}: ${item.fieldDefaultValue}`).join(',\n')
  },
  {
    name: 'getFormRules',
    fn: (form) => {
      return form
        .map((item) => {
          const result = item.rules
            .map((rule) => {
              const str = Object.keys(rule)
                .map((k) => `${k}: ${typeof rule[k] === 'string' ? `"${rule[k]}"` : rule[k]}`)
                .join(',');
              return `{${str}}`;
            })
            .join(',\n');
          if (!result) return null;
          return `${item.field}: [\n${result}\n]`;
        })
        .filter((item) => !!item)
        .join(',\n');
    }
  }
];

async function run(dir, data, isCovered) {
  helpers.forEach((helper) => formHandlebars.registerHelper(helper.name, helper.fn));
  const filePath = dir;
  const temPath = pathResolve(import.meta.url, '../template/info.hbs');
  const temStr = await handleReadFile(temPath);
  const template = formHandlebars.compile(temStr);
  const templateStr = template(data);
  return await handleWriteFile(filePath, templateStr, isCovered);
}

export default run;
