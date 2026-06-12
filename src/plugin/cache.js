import { CacheKey, notClearCacheKeyOnLogout } from '@/config/cache-key.config.js';
import config from '@/config/index.js';

const { storageCatch } = config;

export const CACHE = {
  sessionStorageCache: {
    set(key, value) {
      if (!sessionStorage) return;
      if (key !== null && value !== null) sessionStorage.setItem(key, value);
    },

    get(key) {
      if (!sessionStorage) return null;
      if (key === null) return null;
      return sessionStorage.getItem(key);
    },

    setJSON(key, jsonValue) {
      if (jsonValue !== null) this.set(key, JSON.stringify(jsonValue));
    },

    getJSON(key) {
      const value = this.get(key);
      if (value !== null) return JSON.parse(value);
    },
    remove(key) {
      sessionStorage.removeItem(key);
    }
  },
  localStorageCache: {
    set(key, value) {
      if (!localStorage) return;
      if (key !== null && value !== null) localStorage.setItem(key, value);
    },

    get(key) {
      if (!localStorage) return null;
      if (key === null) return null;
      return localStorage.getItem(key);
    },

    setJSON(key, jsonValue) {
      if (jsonValue !== null) this.set(key, JSON.stringify(jsonValue));
    },

    getJSON(key) {
      const value = this.get(key);
      if (value !== null) return JSON.parse(value);
    },

    remove(key) {
      localStorage.removeItem(key);
    },
    /**
     * 设置 多级缓存
     * @param param.cacheKey 一级key
     * @param param.key 二级key
     * @param param.newVal 新值
     */
    setCache(param) {
      const { cacheKey, key, newVal } = param;
      /** 设置缓存 **/
      let storageData = this.getJSON(cacheKey);
      if (storageData) {
        if (!Object.keys(newVal)?.length) {
          // newVal 为空对象 或者空数组 则 移除缓存
          Reflect.deleteProperty(storageData, key);
        } else {
          storageData[key] = newVal;
        }
      } else {
        storageData = { [key]: newVal };
      }
      this.setJSON(cacheKey, storageData);
    },
    /**
     * 读取 多级缓存
     * @param param.cacheKey 一级key
     * @param param.key 二级key
     * @param param.assignment 有值的回调
     * @param param.notHasAssignment 无值的回调
     */
    readCache(param) {
      const { cacheKey, key, assignment, notHasAssignment = () => {} } = param;
      const storageData = this.getJSON(cacheKey);
      if (storageData && storageData[key]) {
        assignment(storageData[key]);
      } else {
        notHasAssignment();
      }
    },
    ...CacheKey
  }
};

export function clearCache() {
  for (const k in CacheKey) {
    if (notClearCacheKeyOnLogout.includes(k)) return;
    CACHE.localStorageCache.remove(CacheKey[k]);
    CACHE.sessionStorageCache.remove(CacheKey[k]);
  }
}

export const $cache = CACHE[storageCatch + 'Cache'];
export const $CACHE = CACHE;
