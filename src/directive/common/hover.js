import useEleHover from '@/utils/hooks/useEleHover.js';

export default {
  mounted(el, binding) {
    if (binding.value === null) return;
    let callback;
    let selector;
    const options = {
      triggerDelay: 0
    };
    if (Array.isArray(binding.value)) {
      if (!(binding.value[0] instanceof Function)) {
        throw TypeError('binding.value[0] 必须是一个函数');
      }

      callback = (target) => {
        binding.value[0](target, binding.value[3]);
      };

      selector = binding.value[1];
      Object.assign(options, binding.value[2]);
    } else {
      throw TypeError('binding.value 必须是一个数组');
    }

    options.targetRef = el;
    useEleHover(callback, selector, options);
  }
};
