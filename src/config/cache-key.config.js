/**
 * 缓存的 Key 全局配置
 */
export const CacheKey = {
  /**
   * token Key
   */
  TokenKey: 'ADMIN_TOKEN',
  /**
   * carnet Key
   */
  CarnetKey: 'ADMIN_CARNET',
  /**
   * 请求重复提交key
   */
  ReqDuplicateSubmitKey: 'REQ_DUPLICATE_SUBMIT',
  /**
   * 用于检测是否加密 Key
   */
  CryptoEnabledKey: 'CRYPTO_ENABLED',
  /**
   * userStore 持久化缓存key
   */
  UserStoreKey: 'USER_STORE',
  /**
   * settingStore 持久化缓存key
   */
  SettingStoreKey: 'SETTING_STORE',
  /**
   * 用于检测用户切换的缓存数据
   */
  DetectUserSwitchingKey: 'DETECT_USER_SWITCHING',
  /**
   * 默认主题
   */
  DefaultThemeKey: 'DEFAULT_THEME',
  /**
   * 表格列的配置
   */
  ColumnsController: 'COLUMNS_CONTROLLER'
};

/**
 * 退出登录时不需要清除的缓存的Key
 * @type {*[]}
 */
export const notClearCacheKeyOnLogout = [CacheKey.SettingStoreKey, CacheKey.DefaultThemeKey];

const keyPrefix = import.meta.env.VITE_APP_KEY_PREFIX;
// 给有初始Key 的key 赋值
Object.keys(CacheKey).forEach((key) => {
  // const newKey = key.match(/(?<=Beginning)[A-Z][a-zA-Z]+/)?.[0];
  // if (!!newKey) {
  //   CacheKey[newKey] = CacheKey[key];
  // } else {
  CacheKey[key] = `${keyPrefix}-${CacheKey[key]}`;
  // }
});

/**
 * 修改缓存的Key 值
 * @param key {'TokenKey' | 'CarnetKey'}
 * @param callback {String | Function}
 */
export function setCacheKey(key, callback) {
  if (typeof callback === 'function') {
    CacheKey[key] = callback(CacheKey[key]);
    return;
  }
  CacheKey[key] = callback;
}
