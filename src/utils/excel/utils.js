import { createWatermark } from '@/utils/watermark/index.js';

/**
 * 绘画水印
 * @param config
 * @returns string
 */
export const setWatermark = async (config) => {
  const watermarkConfig = {
    gap: [20, 25],
    fontWeight: '400',
    fontSize: '20px',
    fontFamily: 'serif',
    text: '水印文本',
    color: 'rgba(200,200,200,0.3)',
    bgColor: 'rgba(0,0,0,0)',
    ...config
  };
  return await createWatermark(watermarkConfig, 'base64');
};

/**
 * 根据数字序号获取 Excel 列标识
 * @param {number} columnNumber - 列序号（从1开始）
 * @return {string} Excel 列标识（如：1 -> A, 27 -> AA）
 */
export function getExcelColumnName(columnNumber) {
  if (columnNumber <= 0) {
    throw new Error('列序号必须大于0');
  }

  // 使用数组存储结果，最后再join
  const result = [];

  let colNum = columnNumber;
  while (colNum > 0) {
    const remainder = (colNum - 1) % 26;
    result.unshift(String.fromCharCode(65 + remainder));
    colNum = Math.floor((colNum - 1) / 26);
  }

  return result.join('');
}

/**
 * 根据 Excel 列标识获取数字序号
 * @param {string} columnName - Excel 列标识（如：A, AA）
 * @return {number} 列序号（从1开始）
 */
export function getExcelColumnNumber(columnName) {
  if (!columnName || typeof columnName !== 'string') {
    throw new Error('列标识必须是非空字符串');
  }

  const len = columnName.length;
  let result = 0;

  for (let i = 0; i < len; i++) {
    const charCode = columnName.toUpperCase().charCodeAt(i) - 64; // A的ASCII码是65，减去64得到1
    result = result * 26 + charCode;
  }

  return result;
}
