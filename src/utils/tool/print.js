import { printCssContent } from '@/views/checkins/utils/print-css.js';

/**
 * 打印
 * @param {function | string} opt.printCss 获取打印样式
 * @param {function | string} opt.printContent 获取打印内容
 */
export const handlePrint = (opt) => {
  (async () => {
    try {
      const iframeId = 'print-iframe__container';
      const oldIframe = document.getElementById('#' + iframeId);
      if (oldIframe) oldIframe.remove();

      const iframeEl = document.createElement('iframe');
      iframeEl.id = iframeId;
      document.body.appendChild(iframeEl);
      const iframeWindow = iframeEl.contentWindow;
      const iframeDoc = iframeEl.contentDocument;

      const printContent = opt.printContent instanceof Function ? await opt.printContent() : opt.printContent;

      if (printContent instanceof HTMLElement) {
        iframeDoc.body.append(printContent);
      } else if (typeof printContent === 'string') {
        iframeDoc.body.innerHTML = printContent;
      } else {
        new Error('printContent is not HTMLElement or string');
      }
      iframeDoc.head.innerHTML = `<style>
@media print {
  ${printCssContent}
  #header,  #footer, #nav {
    display: none !important;
  }
}
</style>`;

      nextTick(() => {
        iframeWindow.print();
        iframeEl.remove();
      });
    } catch (err) {
      console.error(err);
    }
  })();
};
