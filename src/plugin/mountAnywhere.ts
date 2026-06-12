import { ElConfigProvider } from 'element-plus';
import { getCurrentInstance, App, Component, type ComponentInternalInstance, createVNode, render } from 'vue';

let globalApp: App | null = null;

export interface MountAnywhereOptions {
  props?: Record<string, any>;
  /* 相对挂载目标的位置 */
  position?: InsertPosition;
  /* Teleport 挂载目标（CSS 选择器或 DOM） */
  target?: string | HTMLElement;
  /*
  组件实例
  组件内调用或组件生命周期内调用 → 使用当前组件 appContext
  组件外调用 → 使用全局 appContext
  */
  comInstance?: () => ComponentInternalInstance | null;
  mountNodeKey?: string;
}

const mountContainerId = 'mount-container';

const getMountContainer = () => {
  let mountContainer = document.getElementById(mountContainerId);
  if (!mountContainer) {
    mountContainer = document.createElement('div');
    mountContainer.id = mountContainerId;
    document.body.appendChild(mountContainer);
  }

  return mountContainer;
};

function _mountAnywhere(component: Component, options: MountAnywhereOptions = {}) {
  const { props = {}, position, comInstance, target, mountNodeKey } = options;
  let appContext: any;
  let rootEl: HTMLElement;

  const instance = comInstance?.() || getCurrentInstance();
  if (instance) {
    /* 组件内调用或组件生命周期内调用 → 使用当前组件 appContext */
    appContext = instance.appContext;
    rootEl = instance.proxy?.$el as HTMLElement;
  } else {
    // 组件外调用 → 使用全局 appContext
    if (!globalApp) {
      throw new Error('mountAnywhere: 请先 use(MountAnywherePlugin)');
    }
    appContext = globalApp._context;
    rootEl = getMountContainer();
  }

  /* 如果指定了 target，则挂载到 Teleport 目标 */
  let mountTarget: HTMLElement;
  if (target) {
    mountTarget = typeof target === 'string' ? (document.querySelector(target) as HTMLElement) : target;
    if (!mountTarget) {
      throw new Error(`未找到挂载目标: ${target}`);
    }
  } else {
    mountTarget = rootEl;
  }

  /* 创建容器 */
  const mountNode = document.createElement('div');
  mountNode.dataset['mountNodeKey'] = mountNodeKey;
  mountTarget.insertAdjacentElement(position || 'beforeend', mountNode);

  /* 使用 ElElConfigProvider 包一层 让ElementPlus 的全局配置生效 */
  const _component = h(ElConfigProvider, null, { default: () => h(component, props) });
  // /* 使用 createApp 挂在的组件可以被devTools  */
  // const app = createApp(_component);
  // if (appContext) app._context = appContext;
  // setTimeout(() => {
  //   app.mount(mountNode);
  // });

  const vnode = createVNode(_component);
  if (appContext) vnode.appContext = appContext;

  // 挂载到指定节点
  render(vnode, mountNode);

  /* 卸载 */
  return () => {
    render(null, mountNode);
    // app.unmount();
    mountNode.remove();
    if (mountTarget && mountTarget.id === mountContainerId && !mountTarget.childNodes.length) {
      mountTarget.remove();
    }
  };
}

export const MountAnywherePlugin = {
  install(app: App) {
    globalApp = app;
  }
};

export { _mountAnywhere as mountAnywhere };
