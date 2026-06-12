import QRCode from 'qrcode';

/**
 * 生成二维码
 * 具体配置参考 https://github.com/soldair/node-qrcode
 * @param {string} qrCodeText - 二维码文本
 * @param opt
 * @param {number} opt.width - 二维码宽度
 * @param {number} opt.margin - 二维码边距
 * @param {string} opt.color.dark - 二维码颜色
 * @param {string} opt.color.light - 二维码背景颜色
 *
 */
export const createQrCode = async (qrCodeText = '二维码测试文本', opt = {}) => {
  try {
    const defaultOpt = {
      width: 100,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    };
    const options = { ...defaultOpt, ...opt };
    return await QRCode.toDataURL(qrCodeText, options);
  } catch (err) {
    console.error(err);
  }
};
