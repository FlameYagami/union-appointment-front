import apiHandlebars from 'handlebars';

import { handleReadFile, handleWriteFile } from '#file-server/utils/fileHelpers.js';
import { pathResolve } from '#scripts/utils/pathHelpers.js';

const helpers = [
  {
    name: 'isEqual',
    fn: (a, b) => a === b
  },
  {
    name: 'getUrl',
    fn: (url) => '/' + url.split('/').slice(2).join('/')
  },
  {
    name: 'getFnName',
    fn: (url) => toCamelCase(url, true)
  },
  {
    name: 'formatParam',
    fn: (obj, paramStr, arr) => {
      const type = !obj.type ? '' : obj.type.replace(/^[a-z]/, (a) => a.toUpperCase());
      if (arr.length === 1) return `{${type}${!obj.required ? '?' : ''}} ${obj.name} - ${obj.description || ''}`;
      return `{${type}${!obj.required ? '?' : ''}} ${paramStr}.${obj.name} - ${obj.description || ''}`;
    }
  },
  {
    name: 'arrayOnlyOne',
    fn: (arr) => {
      return arr?.length === 1;
    }
  },
  {
    name: 'readArray',
    fn: (arr, index, key) => {
      if (!!key) {
        return arr[index][key];
      }
      return arr[index];
    }
  },
  {
    name: 'hasParam',
    fn: (arr) => {
      return !!arr?.length || !!arr;
    }
  },
  {
    name: 'getParamKey',
    fn: (belong) => {
      if (belong === 'query') return 'params';
      return 'data';
    }
  }
];

async function run(dir, data, isCovered) {
  helpers.forEach((helper) => apiHandlebars.registerHelper(helper.name, helper.fn));
  const filePath = dir;
  const temPath = pathResolve(import.meta.url, '../template/api.hbs');
  const temStr = await handleReadFile(temPath).then((d) => d.toString());
  const template = apiHandlebars.compile(temStr);
  const templateStr = template(data);
  return await handleWriteFile(filePath, templateStr, isCovered);
}

function toCamelCase(str, upperCaseFirst) {
  const result = str
    ?.split('/')
    ?.slice(2)
    ?.join('/')
    ?.toLowerCase()
    ?.replace(/-(.)|\/(.)/g, (match, group1, group2) => (group1 || group2).toUpperCase());

  return upperCaseFirst && result ? str.charAt(0).toUpperCase() + str.slice(1) : result;
}

export default run;
