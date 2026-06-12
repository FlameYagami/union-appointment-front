import { YES_OR_NO } from '@/meta/base.js';
import { handleDecryptData, handleEncryptData, getCryptoEnabled } from '@/utils/network/crypto.js';

const { parse, stringify } = JSON;
const cryptoEnabled = YES_OR_NO.YES.match(getCryptoEnabled());

export const storePersistSerializer = {
  /**
   * 反序列化
   * @param {string} val
   */
  deserialize: (val) => {
    return cryptoEnabled ? parse(handleDecryptData(val)) : parse(val);
  },
  /**
   * 序列化
   * @param {any} val
   */
  serialize: (val) => (cryptoEnabled ? handleEncryptData(stringify(val)) : stringify(val))
};

export const userStorePersist = {
  ...storePersistSerializer,
  storage: localStorage
};
