import Cookies from 'js-cookie';

import RETRY from '@/auth.config.js';
import { CacheKey } from '@/config/cache-key.config.js';
import { handleDecryptData, handleEncryptData } from '@/utils/network/crypto.js';

const authUtils = (() => {
  return {
    /** 获取默认的 AES 密钥 */
    def_kernel: () => RETRY.KERNEL_STR(),
    /** 获取默认的 AES 初始化向量 */
    def_initial: () => RETRY.INITIAL_STR(),
    /** 获取 AES 密钥 */
    kernel: () => authUtils.getCarnet()?.split?.('|')?.[0] || '',
    /** 获取 AES 初始化向量 */
    initial: () => authUtils.getCarnet()?.split?.('|')?.[1] || '',
    /** 获取 token */
    getToken: () => handleDecryptData(Cookies.get(CacheKey.TokenKey)) || '',
    /** 设置 token */
    setToken: (token) => {
      const encryptToken = handleEncryptData(token);
      return Cookies.set(CacheKey.TokenKey, encryptToken);
    },
    /** 移除 token */
    removeToken: () => Cookies.remove(CacheKey.TokenKey),
    /** 获取 carnet */
    getCarnet: () => handleDecryptData(Cookies.get(CacheKey.CarnetKey)) || '',
    /** 设置 carnet */
    setCarnet: (carnet) => {
      const encryptCarnet = handleEncryptData(carnet);
      return Cookies.set(CacheKey.CarnetKey, encryptCarnet);
    },
    /** 移除 carnet */
    removeCarnet: () => Cookies.remove(CacheKey.CarnetKey)
  };
})();

export default authUtils;
