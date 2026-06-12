import { apiSysUserPasswordAlter, getUserProfile } from '@/api/system/user/user.js';
import PasswordChangeForm from '@/components/PasswordChangeForm/index.vue';
import { useCustomDialog } from '@/hooks/useCustomDialog/index.js';
import { $modal } from '@/plugin/modal.js';
import useUserStore from '@/store/modules/user.js';
import { toLoginRoute } from '@/utils/routes.js';
import UserInfo from '@/views/system/user/components/UserInfo.vue';

export const useAdditionalInformation = () => {
  const configList = getConfig();

  _run();

  function _run(i = 0) {
    const config = configList[i];
    if (!config) return;
    if (config.judge()) {
      config.run(_next);
    } else {
      _next();
    }

    function _next() {
      _run(i + 1);
    }
  }
};

function getConfig() {
  const userStore = useUserStore();
  const { needUserInfo, passwordChanged } = storeToRefs(userStore);
  return [
    /* 变更密码 */
    {
      judge: () => passwordChanged.value !== '1',
      run: showPasswordChange
    },
    /* 补全信息 */
    {
      judge: () => needUserInfo.value !== false,
      run: showCompleteUserInformation
    }
  ];
}

async function showCompleteUserInformation(next) {
  const dialogProps = {
    title: '补充用户信息',
    cancelText: '退出登录',
    confirmText: '确认',
    width: 800,
    closeOnPressEscape: false,
    showClose: false,
    confirm: async (done) => {
      try {
        const { getInfo, changeNeedUserInfo } = useUserStore();
        await contentRef.value.submit();
        await getInfo();
        await changeNeedUserInfo(false);
        done();
        if (next instanceof Function) {
          next();
        }
      } catch (e) {
        console.error(e);
      }
    },
    cancel: (done) => {
      handleLogout(done);
    }
  };
  const { contentRef, dialogRef } = useCustomDialog({
    dialogProps,
    content: (contentRef) => h(UserInfo, { ref: contentRef, 'hide-button': true }),
    immediate: true
  });

  await nextTick();
  dialogRef.value.startLoading();
  const { data } = await getUserProfile();
  contentRef.value.echoData(data || {});
  dialogRef.value.doneLoading();
}

function showPasswordChange() {
  const dialogProps = {
    title: '修改密码',
    cancelText: '退出登录',
    confirmText: '确认',
    width: 600,
    closeOnPressEscape: false,
    showClose: false,
    confirm: async (done) => {
      try {
        const data = await contentRef.value.validate();
        await apiSysUserPasswordAlter(data);
        $modal.msgSuccess('修改成功,请用新密码重新登录');
        await handleLogout(done);
      } catch (e) {
        console.error(e);
      }
    },
    cancel: (done) => {
      handleLogout(done);
    }
  };
  const { contentRef } = useCustomDialog({
    dialogProps,
    content: (contentRef) => h(PasswordChangeForm, { ref: contentRef }),
    immediate: true
  });
}

async function handleLogout(done) {
  await useUserStore().logOut();
  await toLoginRoute();
  done();
  // $modal
  //   .confirm('确定退出系统吗？')
  //   .then(() => useUserStore().logOut())
  //   .then(() => toLoginRoute())
  //   .then(() => {
  //     done();
  //   })
  //   .catch((e) => {
  //     console.error(e);
  //   });
}
