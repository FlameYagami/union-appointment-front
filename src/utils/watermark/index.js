import { getTextSize, getWatermarkRect } from '@/utils/watermark/utils.js';

/**
 * 创建水印
 * @param {Object} watermarkConfig
 * @param {number[]} watermarkConfig.gap
 * @param {string} watermarkConfig.fontWeight
 * @param {string} watermarkConfig.fontSize
 * @param {string} watermarkConfig.fontFamily
 * @param {string | string[]} watermarkConfig.text
 * @param {string} watermarkConfig.color
 * @param {string} watermarkConfig.bgColor
 * @param {'blob' | 'base64'} returnType
 * @returns {Promise<unknown>}
 */
export function createWatermark(watermarkConfig, returnType = 'blob') {
  const {
    gap = [75, 90],
    fontWeight = '400',
    fontFamily = 'serif',
    fontSize = '20px',
    text = '水印文本',
    bgColor = 'rgba(200,200,200,0.3)',
    color = 'rgba(0,0,0,0)'
  } = watermarkConfig;
  return new Promise((resolve) => {
    const { textWidth, textHeight } = getTextSize(text, fontSize, fontWeight, fontFamily);
    const { width, height, offsetX, offsetY } = getWatermarkRect(
      {
        textWidth,
        textHeight
      },
      gap
    );

    const watermarkCanvas = document.createElement('canvas');
    const ctx = watermarkCanvas.getContext('2d');
    watermarkCanvas.width = width;
    watermarkCanvas.height = height;
    ctx.font = `${fontWeight} ${fontSize} ${fontFamily}`;
    ctx.textBaseline = 'ideographic';

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);

    ctx.translate(offsetX * 1.2, offsetY * 0.4);
    ctx.rotate((-45 * Math.PI) / 180);

    ctx.fillStyle = color;

    text.forEach((_text, index) => {
      ctx.fillText(_text, textWidth / -2, textHeight * (0.5 + index));
    });

    if (returnType === 'blob') {
      watermarkCanvas.toBlob(
        (blob) => {
          resolve(URL.createObjectURL(blob));
        },
        'image/png',
        1
      );
    } else if ('base64') {
      resolve(watermarkCanvas.toDataURL('image/png'));
    }
  });
}
