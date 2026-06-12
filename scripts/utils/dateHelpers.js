/**
 * 格式化日期
 * @param {string} format 日期格式，默认 'YYYY-MM-DD HH:mm:ss'
 * @param {Date | string} date 日期对象，默认当前时间
 * @returns {string} 格式化后的日期字符串
 */
export function formatDate(format = 'YYYY-MM-DD HH:mm:ss', date = new Date()) {
  // 处理字符串日期
  const newDate = typeof date === 'string' ? new Date(date) : date;

  // 处理无效日期
  if (isNaN(newDate.getTime())) {
    throw new Error('Invalid Date');
  }

  // 补零函数
  const padZero = (num) => (num < 10 ? `0${num}` : `${num}`);

  const year = newDate.getFullYear();
  const month = padZero(newDate.getMonth() + 1); // 月份从 0 开始，需 +1
  const day = padZero(newDate.getDate());
  const hours = padZero(newDate.getHours());
  const minutes = padZero(newDate.getMinutes());
  const seconds = padZero(newDate.getSeconds());

  // 替换格式占位符
  return format
    .replace(/YYYY/g, year)
    .replace(/MM/g, month)
    .replace(/DD/g, day)
    .replace(/HH/g, hours)
    .replace(/mm/g, minutes)
    .replace(/ss/g, seconds);
}
