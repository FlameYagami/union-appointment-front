import { $moment } from '@/plugin/tool.js';
import { validateTelephone } from '@/utils/validate.js';

/**
 * 获取水印Rect
 * @param textSize
 * @param gap
 * @returns {{offsetX: number, offsetY: number, width: number, height: number}}
 */
export function getWatermarkRect({ textWidth, textHeight }, gap) {
  const result = {
    width: 0,
    height: 0,
    offsetX: 0,
    offsetY: 0
  };

  const a1 = Math.sqrt((textHeight * textHeight) / 2);
  const a2 = Math.sqrt((textWidth * textWidth) / 2);
  result.width = Math.ceil(a1 + a2 + gap[0]);
  result.height = Math.ceil(a1 + a2 + gap[1]);
  result.offsetX = Math.ceil(result.width / 2);
  result.offsetY = Math.ceil(result.height / 2);
  return result;
}

/**
 * 获取文本宽高
 * @param {String} text
 * @param {String?} fontSize
 * @param {String?} fontWeight
 * @param {String?} fontFamily
 * @returns {{textHeight: number, textWidth: number}}
 */
export function getTextSize(text, fontSize, fontWeight, fontFamily) {
  const span = document.createElement('span');
  fontSize && (span.style.fontSize = fontSize);
  fontWeight && (span.style.fontWeight = fontWeight);
  fontFamily && (span.style.fontFamily = fontFamily);
  span.innerText = text;
  span.style.opacity = '0';
  span.style.lineHeight = '1.2';
  span.style.position = 'absolute';
  span.style.top = '0';
  span.style.left = '0';
  document.body.appendChild(span);
  const textSize = {
    textWidth: Math.ceil(span.offsetWidth),
    textHeight: Math.ceil(span.offsetHeight)
  };
  span.remove();
  return textSize;
}

/**
 *
 * @param {string} nickname
 * @param {string} username
 * @returns {string[]}
 */
export function getWatermarkText(nickname, username) {
  return validateTelephone(username)
    ? [nickname, username.slice(7), $moment().format('YYYYMMDD')]
    : [nickname, username, $moment().format('YYYYMMDD')];
}
