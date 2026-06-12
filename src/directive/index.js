import { vBatchDisabledForm } from '@/directive/batchDisabledForm.js';
import textTooltip from '@/directive/common/text-tooltip.js';

import copyText from './common/copyText.js';
import onHover from './common/hover.js';
import { eventDebounce, eventThrottle } from './common/throttle-debounce.js';
import hasPermi from './permission/hasPermi.js';
import isRole from './permission/isRole.js';

export default function directive(app) {
  app.directive('isRole', isRole);
  app.directive('hasPermi', hasPermi);
  app.directive('copyText', copyText);
  app.directive('throttle', eventThrottle);
  app.directive('debounce', eventDebounce);
  app.directive('on-hover', onHover);
  app.directive('text-tooltip', textTooltip);
  app.directive('batch-disabled-form', vBatchDisabledForm);
}
