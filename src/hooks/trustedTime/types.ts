import 'vue';

/**
 * 服务器时间同步插件配置项
 */
export interface TrustedTimeOptions {
  /**
   * 获取服务器当前时间的方法，必须返回 Promise<Date>
   */
  fetchServerTime: () => Promise<Date>;

  /**
   * 是否自动启动定时同步（默认 true）
   */
  autoStart?: boolean;

  /**
   * 同步间隔时间，单位为毫秒（默认 5 分钟）
   */
  intervalMs?: number;
}

/**
 * 服务器时间同步类（封装了 offset、定时同步、时间获取等功能）
 */
export interface ServerTrustedTimeType {
  /**
   * 获取当前可信时间戳（与服务器同步后偏移修正）
   */
  now(): number;

  /**
   * 获取当前可信 Date 对象
   */
  nowDate(): Date;

  /**
   * 获取与本地时间的偏差（毫秒）
   */
  getOffset(): number;

  /**
   * 手动同步一次服务器时间
   */
  sync(): Promise<void>;

  /**
   * 启动定时同步
   */
  startSync(intervalMs?: number): void;

  /**
   * 停止定时同步
   */
  stopSync(): void;
}

/**
 * 插件安装后，自动挂载到全局组件实例上的 $trustedTime 属性类型声明
 */
declare module 'vue' {
  interface ComponentCustomProperties {
    $trustedTime: ServerTrustedTimeType;
  }
}
