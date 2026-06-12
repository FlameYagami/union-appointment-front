export const ctComProps = [
  'showFooter',
  'hideConfirm',
  'hideCancel',
  'confirmText',
  'confirmType',
  'confirmClass',
  'cancelText',
  'cancelType',
  'cancelClass',
  'confirm',
  'cancel',
  'disableConfirm',
  'showLoading',
  'minWidth',
  'beforeClose',
  'loadData',
  'titleAlign',
  'footerAlign'
];

export const formatSize = (size: number | string) => {
  if (typeof size === 'string') {
    const _size = parseInt(size);
    return !Number.isNaN(_size) ? _size + 'px' : size;
  } else {
    return size + 'px';
  }
};
