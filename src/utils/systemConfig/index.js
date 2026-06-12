import { apiGetSysConfigValues } from '@/api/system/config.js';

const systemConfigMap = new Map();

export function useSystemConfig(...args) {
  const data = ref({});

  return (() => {
    const configKeys = [];
    args.forEach((k) => {
      const key = toCamelCase(k);
      if (typeof key === 'string') {
        data.value[key] = null;
        const cacheData = systemConfigMap.get(key);
        if (cacheData) {
          data.value[key] = cacheData;
        } else {
          configKeys.push(k);
        }
      }
    });

    if (configKeys.length > 0) {
      apiGetSysConfigValues(configKeys.join(','))
        .then((resp) => {
          for (const item of resp.data) {
            const key = toCamelCase(item.configKey);
            data.value[key] = item.configValue;
            systemConfigMap.set(key, item.configValue);
          }
        })
        .catch((err) => {
          console.error(err);
        });
    }
    return toRefs(data.value);
  })();
}

function toCamelCase(str) {
  return str
    .split('-')
    .map((str) => str.toUpperCase().trim())
    .join('_');
}
