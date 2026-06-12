import type { AxiosRequestConfig, AxiosResponse } from 'axios';

interface ExpandAxiosRequestConfigHeader extends AxiosRequestConfig.headers {
  /** 是否需要token(默认为true) */
  isToken?: boolean;
}

interface ExpandParameters {
  headers?: ExpandAxiosRequestConfigHeader;
  /** 是否允许取消请求(默认为true) */
  isAllowedAbort?: boolean;
  /** 请求的key */
  requestKey?: string;
  /** 是否需要阻止重复提交(只要不为false就需要阻止重复提交) */
  preventRepeatSubmit?: boolean;
  /** 是否需要loading(默认为false-需要loading) */
  notLoading?: boolean;
}

/** axios请求拦截器参数 */
export type ExpandAxiosRequestParameters = AxiosRequestConfig & ExpandParameters;

/** axios响应拦截器参数 */
export type ExpandAxiosResponseParameters = AxiosResponse & ExpandParameters;
