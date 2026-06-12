import { pinyin } from 'pinyin-pro';

/**
 *
 * @param {object[]} sourceData
 * @param [options]
 * @param {string} [options.labelAlias = 'label'] - 标签别名
 * @param {string} [options.prefixAlias = 'prefix'] - 前缀别名
 * @param {string} [options.suffixAlias = 'suffix'] - 后缀别名
 * @param {function} [options.sourceDataFormat = (v) => toValue(v)] - 格式化源数据的函数
 * @param {boolean} [options.enablePinyin = false] - 是否启用拼音搜索
 */
export function useSelectFilter(sourceData, options = {}) {
  const {
    labelAlias = 'label',
    prefixAlias = 'prefix',
    suffixAlias = 'suffix',
    sourceDataFormat = (v) => toValue(v),
    enablePinyin = false
  } = options;

  const enhancedData = ref([]);
  const filteredOptions = ref([]);

  // 笛卡尔积辅助函数
  const generateCombinations = (arr) => {
    // 如果输入不是数组或为空，返回空组合
    if (!Array.isArray(arr) || arr.length === 0) return [''];

    return arr.reduce(
      (a, b) => {
        const res = [];
        // 强制将 b 转为数组（防止 pinyin-pro 返回了非数组项）
        const bArray = Array.isArray(b) ? b : [b];

        a.forEach((aItem) => {
          bArray.forEach((bItem) => {
            res.push(aItem + bItem);
          });
        });
        return res;
      },
      ['']
    );
  };

  function createPinyin(fullSearchText) {
    const fullPinyinList = pinyin(fullSearchText, { multiple: true, toneType: 'none', type: 'array' });
    const initialsList = pinyin(fullSearchText, {
      multiple: true,
      pattern: 'first',
      toneType: 'none',
      type: 'array'
    });

    const pinyinCombos = generateCombinations(fullPinyinList);
    const initialCombos = generateCombinations(initialsList);

    return { pinyinCombos, initialCombos };
  }

  const initData = () => {
    enhancedData.value = sourceDataFormat(sourceData).map((item) => {
      const label = item[labelAlias] || '';
      const prefix = item[prefixAlias] || '';
      const suffix = item[suffixAlias] || '';

      // 关键点：将 前缀+主体+后缀 合并成一个完整的搜索文本
      const fullSearchText = `${prefix}${label}${suffix}`;

      const _searchIndexArr = [fullSearchText];

      if (enablePinyin) {
        const { pinyinCombos, initialCombos } = createPinyin(fullSearchText);
        _searchIndexArr.push(pinyinCombos.join('|'), initialCombos.join('|'));
      }

      return {
        ...item,
        // 搜索索引包含：原始全文本、全拼组合、首字母组合
        _searchIndex: _searchIndexArr.join('|').toLowerCase()
      };
    });
    filteredOptions.value = [...enhancedData.value];
  };

  const filterMethod = (query) => {
    if (!query) {
      filteredOptions.value = [...enhancedData.value];
      return;
    }
    const key = query.toLowerCase().trim();
    filteredOptions.value = enhancedData.value.filter((item) => item._searchIndex.includes(key));
  };

  watch(
    sourceData,
    () => {
      initData();
    },
    { immediate: true }
  );

  return { filteredOptions, filterMethod };
}
