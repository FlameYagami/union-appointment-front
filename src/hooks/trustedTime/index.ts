import { apiGetSysInfoTime } from '@/api/system/trrusted-time.js';
import type { TrustedTimeOptions } from '@/hooks/trustedTime/types';
import { ServerTrustedTime } from '@/hooks/trustedTime/utils';

const trustedTimeOptions: TrustedTimeOptions = {
  fetchServerTime: async () => {
    const { data } = await apiGetSysInfoTime();
    return new Date(data);
  },
  autoStart: true,
  intervalMs: 10 * 60 * 1000
};

const trustedTime = new ServerTrustedTime(trustedTimeOptions.fetchServerTime);

export const useTrustedTime = () => {
  return trustedTime;
};

export const initTrustedTime = once(() => {
  if (trustedTimeOptions.autoStart !== false && trustedTime.getOffset() === 0) {
    trustedTime.startSync(trustedTimeOptions.intervalMs);
  }
});

export function once<T extends (...args: any[]) => any>(fn: T): T {
  let called = false;
  let result: ReturnType<T>;

  return function (this: ThisParameterType<T>, ...args: Parameters<T>): ReturnType<T> {
    if (!called) {
      called = true;
      result = fn.apply(this, args);
    }
    return result;
  } as T;
}
