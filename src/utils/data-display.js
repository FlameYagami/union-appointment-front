import DictTag from '@/components/DictTag/index.vue';

/**
 * @interface ConfigItem
 * @property {string} prop
 * @property {string} label
 * @property {object[]} [dictOptions]
 */

/**
 * 获取 数据展示组件
 * @param options
 * @param {Record<string, any>} options.data - 展示的数据
 * @param {ConfigItem[]} options.config - 展示的数据
 * @param {Record<string, any>} [options.classNameMap] - 展示的数据每一项的class
 * @param {string} [options.className] - 展示数据的容器的class
 * @param {string} [options.labelWidth] - label的宽度
 */
export const getDataDisplayComponent = (options) => {
  const config = formatConfig(options);
  const labelWidth = typeof options.labelWidth === 'number' ? options.labelWidth + 'px' : options.labelWidth;
  return h(
    'div',
    { class: `data-viz ${options.className}`, style: { '--data-viz-item-label-width': labelWidth } },
    config.map((item) => {
      return h('div', { class: item.classNames }, [getLabelTag(item.label), getContentTag(item)]);
    })
  );
};

const formatConfig = ({ config, data, classNameMap }) => {
  return config.map((item) => {
    const _item = {
      label: item.label,
      value: data[item.prop],
      dictOptions: unref(item.dictOptions),
      classNames: ['data-viz-item', propToClassName(item.prop)]
    };
    if (item.dictOptions) _item.dictOptions = unref(item.dictOptions);
    if (item.format instanceof Function) _item.value = item.format(data);
    const _className = classNameMap?.[item.prop];
    if (_className && typeof _className === 'string') {
      _item.classNames.push(_className);
    } else if (Array.isArray(_className)) {
      _item.classNames.concat(_className);
    }
    _item.classNames = _item.classNames.join(' ');
    return _item;
  });
};

const getLabelTag = (label) => h('label', { class: 'data-viz-item__label' }, label);
const getContentTag = (item) => {
  return h('div', { class: 'data-viz-item__content' }, getContent(item));
};

const getContent = (item) => {
  if (Array.isArray(item.dictOptions)) {
    return h(DictTag, { options: item.dictOptions, value: item.value });
  } else {
    return item.value;
  }
};

const propToClassName = (prop) => prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
