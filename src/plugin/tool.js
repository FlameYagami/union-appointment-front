import bigDecimal from 'js-big-decimal';
import _ from 'lodash';
import moment from 'moment';
import { v4 as uuidV4 } from 'uuid';

import { useTrustedTime } from '@/hooks/trustedTime/index';
import bigDecimalUtils from '@/plugin/big-decimal-utils.js';

const { nowDate } = useTrustedTime();

export const $lodash = _;
export const $uuidV4 = uuidV4;
export const $moment = createMomentTool();
export const $bigDecimalUtils = bigDecimalUtils;
export const $bigDecimal = bigDecimal;

/** @returns {moment} */
function createMomentTool() {
  const m = (...args) => {
    if (args.length === 0 || !args[0]) {
      return new moment(nowDate());
    }
    return new moment(...args);
  };

  for (const [key, val] of Object.entries(moment)) {
    m[key] = val;
  }

  return m;
}
