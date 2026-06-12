/* 声明 JS 模块类型 */
declare module '*.js';

declare module '*.vue' {
  import { DefineComponent } from 'vue';
  const component: DefineComponent<object, object, any>;
  export default component;
}

// 为环境变量提供类型提示
interface ImportMetaEnv {
  /** 系统标题 */
  readonly VITE_APP_TITLE: string;

  /** 缓存key的前缀 */
  readonly VITE_APP_KEY_PREFIX: string;

  /** 是否在打包时开启压缩，支持 gzip 和 brotli */
  readonly VITE_BUILD_COMPRESS: string;

  /** 接口请求路径 */
  readonly VITE_APP_REQUEST_URL: string;

  /** 构建（打包时）的文件路径 */
  readonly VITE_APP_BUILD_FILE_URL: string;

  /** 文件路径前缀 */
  readonly VITE_APP_BASE_FILE_API: string;

  /** 是否开启实时代码检查 */
  readonly VITE_APP_ENABLE_LINT: string;

  /** 配置 */
  readonly VITE_APP_ENV: string;

  /** 接口请求路径API前缀 */
  readonly VITE_APP_REQUEST_BASE_API: string;

  /** 服务器端口 */
  readonly VITE_APP_SERVE_PORT: string;

  /** 文件路径 */
  readonly VITE_APP_SERVE_FILE_URL: string;

  /** 开发环境是否启用 vue-devtools */
  readonly VITE_APP_ENABLE_VUE_DEVTOOLS: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
