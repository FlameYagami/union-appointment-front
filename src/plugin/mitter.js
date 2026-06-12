import mitt from 'mitt';

import { $lodash } from '@/plugin/tool.js';

const _emitter = mitt();
export const eventBus = {
  $pub: (...args) => {
    _emitter.emit($lodash.head(args), args[1]);
  },
  $sub: function (...reset) {
    Reflect.apply(_emitter.on, _emitter, $lodash.toArray(reset));
  },
  $unsub: function (...reset) {
    Reflect.apply(_emitter.off, _emitter, $lodash.toArray(reset));
  }
};

export const $pub = eventBus.$pub;
export const $sub = eventBus.$sub;
export const $unsub = eventBus.$unsub;
