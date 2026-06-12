import { getSysPermission, apiSysLoginLogin, logout, apiGetPubConfig } from '@/api/login.js';
import { getUserInfoSimple } from '@/api/system/user/user.js';
import { CacheKey } from '@/config/cache-key.config.js';
import { YES_OR_NO } from '@/meta/base.js';
import { $CACHE, clearCache } from '@/plugin/cache.js';
import { clearRoutes } from '@/router/index.js';
import useRoutesStore from '@/store/modules/routes.js';
import useSettingsStore from '@/store/modules/settings.js';
import useTabsStore from '@/store/modules/tabs.js';
import { userStorePersist } from '@/store/utils/storePersistSerializer.js';
import { randomString } from '@/utils//index.js';
import authUtils from '@/utils/auth.js';
import { handleEncryptData, hashEncryptData, setCryptoEnabled } from '@/utils/network/crypto.js';
import { rsaEncrypt } from '@/utils/network/jsencrypt.js';

const initUser = (isClear) => {
  return {
    token: isClear ? '' : authUtils.getToken(),
    aesKey: isClear ? '' : authUtils.kernel(),
    aesIv: isClear ? '' : authUtils.initial(),
    permissions: [],
    roleLabels: [],
    deptLabels: [],
    deptId: '',
    roleId: '',
    userId: '',
    nickname: '',
    username: '',
    userType: '',
    passwordChanged: '',
    /* 是否需要填写用户信息 */
    needUserInfo: false
  };
};

const useUserStore = defineStore('user', {
  state: () => initUser(),
  getters: {
    curRoleCode: (state) => state.roleLabels.find((v) => v.id === state.roleId)?.roleCode || undefined
  },
  actions: {
    changeNeedUserInfo(val) {
      this.needUserInfo = val;
    },
    // 登录
    login(userInfo) {
      const aesKey = randomString(16);
      const aesIv = randomString(16);
      const aesStr = aesKey + '|' + aesIv;
      authUtils.setCarnet(aesStr);
      const data = {
        username: userInfo.username.trim(),
        password: handleEncryptData(userInfo.password, authUtils.kernel(), authUtils.initial()),
        carnet: rsaEncrypt(aesStr, userInfo.cryptoKey),
        captcha: userInfo.captcha
      };
      return new Promise((resolve, reject) => {
        apiSysLoginLogin(data)
          .then((res) => {
            authUtils.setToken(res.data);
            this.token = res.data;
            return this.getInfo();
          })
          .then(({ roleId }) => useRoutesStore().setRoutes(roleId))
          .then(() => getUserInfoSimple())
          .then((res) => {
            this.needUserInfo = res.data.needUserInfo;
            this.userType = res.data.userType;
            resolve();
          })
          .catch((error) => {
            reject(error);
          });
      });
    },
    getPubConfig() {
      return new Promise((resolve, reject) => {
        apiGetPubConfig()
          .then((res) => {
            setCryptoEnabled(res.data.cryptoEnabled);
            useSettingsStore().changeAdminWatermark(res.data.webWatermark === YES_OR_NO.YES.code);
            resolve(res.data);
          })
          .catch((err) => reject(err));
      });
    },
    /**
     * 获取用户信息
     */
    getInfo() {
      return new Promise((resolve, reject) => {
        // 用于检测是否加密
        this.getPubConfig()
          .then(() => getSysPermission())
          .then((res) => {
            if (!res.data.roleLabels?.length) {
              throw new Error('当前用户未分角色，请联系管理员分配角色!');
            }
            this.permissions = res.data.permissions;
            this.roleLabels = res.data.roleLabels;
            this.deptLabels = res.data.deptLabels;
            this.deptId = res.data.deptId;
            this.roleId = res.data.roleId;
            this.userId = res.data.userId;
            this.nickname = res.data.nickname;
            this.username = res.data.username;
            this.passwordChanged = res.data.passwordChanged;
            $CACHE.localStorageCache.set(CacheKey.DetectUserSwitchingKey, hashEncryptData(this.userId));
            resolve(res.data);
          })
          .catch((error) => {
            reject(error);
          });
      });
    }, // 退出系统
    logOut() {
      return new Promise((resolve, reject) => {
        logout()
          .then(() => {
            this.clearUserInfo();
            authUtils.removeToken();
            authUtils.removeCarnet();
            clearRoutes();
            useTabsStore().clearAllVisitedRoutes();
            useRoutesStore().clearRoutes();
            clearCache();
            resolve();
          })
          .catch((error) => {
            reject(error);
          });
      });
    },
    clearUserInfo() {
      Object.assign(this, initUser(true));
    }
  },
  persist: {
    key: CacheKey.UserStoreKey,
    pick: ['userType', 'nickname', 'username', 'telephone', 'passwordChanged', 'needUserInfo'],
    storage: userStorePersist.storage,
    serializer: {
      deserialize: userStorePersist.deserialize,
      serialize: userStorePersist.serialize
    }
  }
});

export default useUserStore;
