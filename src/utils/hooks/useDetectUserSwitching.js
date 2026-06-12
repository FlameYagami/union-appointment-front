import { CacheKey } from '@/config/cache-key.config.js';
import { $CACHE, clearCache } from '@/plugin/cache.js';
import { $modal } from '@/plugin/modal.js';
import useUserStore from '@/store/modules/user.js';
import { storePersistSerializer } from '@/store/utils/storePersistSerializer.js';
import authUtils from '@/utils/auth.js';
import { hashEncryptData } from '@/utils/network/crypto.js';
import { toLoginRoute } from '@/utils/routes.js';

/**
 * 检测用户切换
 */
export function useDetectUserSwitching() {
  let hasModal = false;

  useEventListener(window, 'visibilitychange', handleVisibilityChange);

  async function handleVisibilityChange() {
    if (document.visibilityState === 'visible') {
      /* 当标签页原先的用户数据 */
      const { userId, username, nickname } = storeToRefs(useUserStore());
      /* 最新的userId */
      const detectUserSwitchingUserId = $CACHE.localStorageCache.get(CacheKey.DetectUserSwitchingKey);

      /* 关闭modal */
      if (hasModal) {
        $modal.closeModal();
        hasModal = false;
      }

      if (!detectUserSwitchingUserId && !userId.value) return;

      if (!detectUserSwitchingUserId) {
        /* 已退出 */
        hasModal = true;
        $modal
          .confirm({
            message: `系统检测到您的账号<span class="msg-user">${username.value}[${nickname.value}]</span>已退出!`,
            confirmButtonText: '前往登录页',
            showCancelButton: false,
            dangerouslyUseHTMLString: true,
            closeOnClickModal: false,
            closeOnPressEscape: false,
            closeOnHashChange: false,
            showClose: false
          })
          .then(() => {
            toLoginRoute();
            hasModal = false;
          })
          .catch(() => {
            hasModal = false;
          });
        return;
      }
      if (!userId.value) {
        /* 已登录 */
        if (!authUtils.getToken()) {
          // 若没有token 则移除缓存
          clearCache();
          return;
        }

        /* 最新的用户信息 */
        const userStoreInfo = storePersistSerializer.deserialize($CACHE.localStorageCache.get(CacheKey.UserStoreKey));
        hasModal = true;
        $modal
          .confirm({
            message: `系统检测到当前浏览器已登录<span class="msg-user">${userStoreInfo.username}[${userStoreInfo.nickname}]</span>账号!`,
            confirmButtonText: `继续`,
            cancelButtonText: '退出登录',
            dangerouslyUseHTMLString: true,
            closeOnClickModal: false,
            closeOnPressEscape: false,
            closeOnHashChange: false,
            showClose: false
          })
          .then(() => {
            location.replace('/');
            hasModal = false;
          })
          .catch(async () => {
            await useUserStore().logOut();
            toLoginRoute();
            hasModal = false;
          });
        return;
      }
      if (detectUserSwitchingUserId !== hashEncryptData(userId.value)) {
        /* 切换 */
        /* 最新的用户数据 */
        const userStoreInfo = storePersistSerializer.deserialize($CACHE.localStorageCache.get(CacheKey.UserStoreKey));
        hasModal = true;
        $modal
          .confirm({
            message: `系统检测到您的账号已由<span class="msg-user">${username.value}[${nickname.value}]</span>切换到<span class="msg-user">${userStoreInfo.username}[${userStoreInfo.nickname}]</span>!`,
            confirmButtonText: '刷新页面',
            showCancelButton: false,
            dangerouslyUseHTMLString: true,
            closeOnClickModal: false,
            closeOnPressEscape: false,
            closeOnHashChange: false,
            showClose: false
          })
          .then(() => {
            location.replace('/');
            hasModal = false;
          })
          .catch(() => {
            hasModal = false;
          });
      }
    }
  }
}
