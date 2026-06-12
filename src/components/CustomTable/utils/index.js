import { $modal } from '@/plugin/modal.js';

export function isInsideElement(el, insideClassNames) {
  return insideClassNames.some((item) => el.closest(`.${item}`));
}

export function createCopyBtn(event) {
  const copyBtn = document.createElement('span');
  document.body.appendChild(copyBtn);
  copyBtn.innerText = '复制';
  copyBtn.classList.add('ct-table__copy-btn');
  Object.assign(copyBtn.style, {
    position: 'absolute',
    top: event.clientY + 'px',
    left: event.clientX + 'px',
    zIndex: 9999,
    backgroundColor: '#FFFFFF',
    padding: '5px 10px',
    borderRadius: '4px',
    boxShadow: '0 0 4px rgba(0, 0, 0, 0.2)',
    color: '#333333',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  });
  return copyBtn;
}

export function handleCopy(text) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text);
  } else {
    const textArea = document.createElement('textArea');
    textArea.value = text;
    textArea.style.width = '0px';
    textArea.style.position = 'fixed';
    textArea.style.left = '-999px';
    textArea.setAttribute('readonly', 'readonly');
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    $modal.msgSuccess(`复制[${text}]成功`, { duration: 1000 });
  }
}
