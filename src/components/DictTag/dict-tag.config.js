import dictTagModule from './dict-tag.module.scss';

export const dictTagColorMap = {
  default: '默认',
  ...Object.keys(dictTagModule).reduce((acc, key) => {
    acc[key] = dictTagModule[key].replace(/['"]/g, '');
    return acc;
  }, {})
};

export const getDictColorOptions = () => {
  return Object.keys(dictTagColorMap).map((k) => {
    return {
      label: dictTagColorMap[k],
      value: k
    };
  });
};
