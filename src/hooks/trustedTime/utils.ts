import type { ServerTrustedTimeType } from '@/hooks/trustedTime/types';

export class ServerTrustedTime implements ServerTrustedTimeType {
  private offset = 0;
  private syncInterval: number | null = null;

  constructor(private fetchServerTime: () => Promise<Date>) {}

  now = (): number => {
    return Date.now() + this.offset;
  };

  nowDate = (): Date => {
    return new Date(this.now());
  };

  getOffset = (): number => {
    return this.offset;
  };

  sync = async (): Promise<void> => {
    try {
      const clientSent = Date.now();
      const serverDate = await this.fetchServerTime();
      const clientReceived = Date.now();
      const clientMid = (clientSent + clientReceived) / 2;
      this.offset = Math.floor(serverDate.getTime() - clientMid);
      console.info('[TrustedTime] offset:', this.offset, 'ms');
    } catch (err) {
      console.warn('[TrustedTime] sync failed:', err);
    }
  };

  startSync = (intervalMs = 5 * 60 * 1000): void => {
    this.sync();
    this.syncInterval = window.setInterval(() => this.sync(), intervalMs);
  };

  stopSync = (): void => {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  };
}
