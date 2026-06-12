import bigDecimal from 'js-big-decimal';

/**
 *
 * @param {number | string} num - 要处理的数字
 * @param {number?} decimalPlaces -- 保留的小数位数
 * @param {boolean?} stripTrailingZero -- 是否去除尾随0 （true-会返回数字、false-会返回字符串）
 * @return {number | string}
 */
const toFixed = (num, decimalPlaces = 0, stripTrailingZero = true) => {
  const _num = new bigDecimal(num);
  const result = _num.round(decimalPlaces, bigDecimal.RoundingModes.HALF_UP).getValue();
  return stripTrailingZero ? Number(result) : result;
};

const getPlaces = (digits) => {
  let places = 1;
  let idx = digits;
  while (digits > 0) {
    idx--;
    places *= 10;
  }
  return new bigDecimal(places);
};

const getBigDecimalInstance = (val) => new bigDecimal(val);

export default {
  toFixed,
  getBigDecimalInstance
};
