import { $uuidV4 } from '@/plugin/tool.js';
import { currentRoute } from '@/router/index.js';
import { toCamelCase } from '@/utils/index.js';

export function getApiImport(apiNameMap, apiParam) {
  if (apiParam instanceof Object) {
    const apiImportFrom = `@/api/${apiParam.dir.split('\\api\\')[1].replaceAll('\\', '/')}`;
    const apiParamFnNames = apiParam.data.api.map((item) => item.fnName);
    const pageParamApiNames = Object.values(apiNameMap)
      .filter((apiName) => apiParamFnNames.includes(apiName))
      .join(',');
    return !pageParamApiNames ? '' : `import {${pageParamApiNames}} from '${apiImportFrom}'`;
  }
}

export function handleApiDoc(resData, UrlKeyReg) {
  const typeArr = [];
  const paths = [];
  for (const pathsKey in resData.paths) {
    const url = pathsKey;
    const item = resData.paths[pathsKey];
    const itemData = [];
    const itemKeys = Object.keys(item);
    for (const itemKey in item) {
      const method = itemKey;
      const api = item[itemKey];
      const fnName = getFnName(url, itemKeys.length, method);
      const reqParams = getReqParams(resData.definitions, api.parameters);

      itemData.push({
        // id: Math.ceil(Math.random() * Math.pow(10, 8)) + "" + Math.ceil(Math.random() * Math.pow(10, 8)),
        id: $uuidV4(),
        url,
        method,
        fnName,
        paramIn: reqParams?.[0]?.in,
        reqParams,
        tags: api.tags,
        permissions: api.description,
        apiComment: api.summary,
        consumes: api.consumes
      });
    }
    paths.push(...itemData);
  }

  const result = resData.tags.map((tag) => {
    return {
      tag: tag.name,
      tagDescription: tag.description,
      children: [],
      id: Math.ceil(Math.random() * Math.pow(10, 8)) + '' + Math.ceil(Math.random() * Math.pow(10, 8))
    };
  });
  for (const path of paths) {
    const index = result.findIndex((f) => f.tag === path.tags[0]);
    result[index].urlKey = path.url.match(UrlKeyReg)?.[0];
    result[index].url = path.url;
    result[index].children.push(path);
  }
  return result;

  function getFnName(url, len, method) {
    const rawUrl = url.indexOf('/api') !== -1 ? url.split('/api')[1] : url;
    let prefix = '';
    if (method === 'get' || method === 'delete') {
      prefix = method;
    } else if (len >= 2) {
      switch (method) {
        case 'post':
          prefix = 'add';
          break;
        case 'put':
          prefix = 'edit';
          break;
      }
    }
    const urls = rawUrl.split('/').filter((s) => !!s);
    return getFunctionName(prefix, '', urls);
  }

  // 提取请求参数
  function getReqParams(definitions, parameters) {
    if (!parameters) return null;
    let param = [];
    const schema = parameters[0].schema;
    if (!!schema) {
      const originalRef = schema?.originalRef;
      if (!!originalRef) {
        param = handleOriginalRef(definitions[originalRef], parameters[0].in);
      } else {
        const type = schema?.type;
        param[0] = {
          name: parameters[0].name,
          in: parameters[0].in,
          type: type,
          required: parameters[0].required,
          description: parameters[0].description,
          items: schema.items
        };
        if (!typeArr.includes(type)) typeArr.push(type);
      }
    } else {
      param = parameters.map((item) => {
        if (!typeArr.includes(item.type)) typeArr.push(item.type);
        return {
          name: item.name,
          in: item.in,
          type: item.type,
          required: item.required,
          description: item.description,
          items: item.items
        };
      });
    }
    return formatType(param);

    function formatType(param) {
      return param.map((item) => {
        if (item.type === 'integer') {
          item.type = 'number';
          if (item.name.toLowerCase().indexOf('id') > -1) {
            item.type = 'string';
          }
        }
        if (item.type === 'array' && item.items?.type === 'integer') {
          item.items.type = 'number';
          if (item.name.toLowerCase().indexOf('id') > -1) {
            item.items.type = 'string';
          }
        }
        return item;
      });
    }

    function handleOriginalRef(original, propertyIn) {
      const param = [];
      for (const propertiesKey in original.properties) {
        const apiObj = {
          name: propertiesKey,
          in: propertyIn,
          required: !!original.required?.includes(propertiesKey),
          type: original.properties[propertiesKey].type,
          description: original.properties[propertiesKey].description,
          items: original.properties[propertiesKey].items
        };
        if (!!apiObj.items && !!apiObj.items.originalRef) {
          apiObj.items = handleOriginalRef(definitions[apiObj.items.originalRef], apiObj.name);
        }
        param.push(apiObj);
        if (!typeArr.includes(original.properties[propertiesKey].type)) {
          typeArr.push(original.properties[propertiesKey].type);
        }
      }
      return param;
    }
  }
}

/**
 * 生成api名称
 * @param prefix
 * @param suffix
 * @param arr
 * @returns {string}
 */
export function getFunctionName(prefix = '', suffix = '', arr = [currentRoute.value.query.name]) {
  if (prefix) arr.unshift(prefix);
  if (suffix) arr.push(suffix);
  return 'api' + toCamelCase(arr.join('_'), true);
}

export function filterName(name, prefix) {
  const reg = new RegExp(`^${prefix}`);
  return name.replace(reg);
}
