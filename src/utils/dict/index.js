import { getDicts } from '@/api/system/dict/data.js';
import useDictStore from '@/store/modules/dict.js';

/**
 * 获取字典数据
 * 参数中有对象则视为枚举
 * 示例:
 * useDict(
 *   'data_status',
 *   {
 *     DATA_STATUS,
 *     DATA_STATUS: {
 *       meta: DATA_STATUS,
 *       colorList: ['primary' | 'success' | 'warning' | 'danger' | 'info']
 *     }
 *   }
 * )
 */
export function useDict(...args) {
  const data = ref({});

  return (() => {
    args.forEach((item) => {
      if (typeof item === 'string') {
        data.value[item] = [];
        const cacheDict = useDictStore().getDict(item);
        if (cacheDict) {
          data.value[item] = cacheDict;
        } else {
          getDicts({ dictCode: item }).then((resp) => {
            data.value[item] = resp.data.map((p) => ({
              label: p.dictLabel,
              value: p.dictValue,
              colorType: p.colorType,
              dictCss: p.dictCss
            }));
            useDictStore().setDict(item, data.value[item]);
          });
        }
      } else if (Object.prototype.toString.call(item) === '[object Object]') {
        const result = metaToDict(item);
        Object.keys(result).forEach((k) => {
          data.value[k] = result[k];
        });
      }
    });
    return toRefs(data.value);
  })();
}

export const useDictAsync = (...args) => {
  const data = reactive({});

  return (async () => {
    try {
      for (const item of args) {
        if (typeof item === 'string') {
          data[item] = [];
          const cacheDict = useDictStore().getDict(item);
          if (cacheDict) {
            data[item] = cacheDict;
          } else {
            const resp = await getDicts({ dictCode: item });
            data[item] = resp.data.map((p) => ({
              label: p.dictLabel,
              value: p.dictValue,
              colorType: p.colorType,
              dictCss: p.dictCss
            }));
            useDictStore().setDict(item, data[item]);
          }
        } else if (Object.prototype.toString.call(item) === '[object Object]') {
          const result = metaToDict(item);
          Object.keys(result).forEach((k) => {
            data[k] = result[k];
          });
        }
      }
    } catch (err) {
      console.error(err);
    }
    return toRefs(data);
  })();
};

export const getDictLabelByValue = (_dict, dictValue) => {
  const dict = toValue(_dict);
  if (!dict || !dictValue) return null;
  return dict.find((item) => item.value === dictValue)?.label || null;
};

export const getDictValueByLabel = (dict, dictLabel) => {
  if (!dict || !dictLabel) return null;
  return dict.find((item) => item.label === dictLabel)?.value || null;
};

/**
 * 枚举转字典
 * @param meta
 * @returns {{}}
 */
function metaToDict(meta) {
  const obj = {};
  Object.keys(meta).forEach((k) => {
    let m = meta[k];
    let colorTypeList = [];
    if (m.meta) {
      colorTypeList = m.colorList || [];
      m = m.meta;
    }

    obj[k.toLocaleLowerCase()] = m.list.map((item, index) => {
      return {
        label: item.intro,
        value: item.code,
        colorType: colorTypeList[index]
      };
    });
  });
  return obj;
}

export default {
  install(app) {
    app.provide('useDict', useDict);
  }
};
