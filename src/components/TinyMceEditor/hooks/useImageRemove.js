export const useImageRemove = (tinymceId, imgList, uploadedImageList, emit) => {
  const iframeId = tinymceId + '_ifr';
  let observer;

  function listenToDeleteImages() {
    /**
     * @type {HTMLIFrameElement}
     */
    const tinyMceIframeEl = document.getElementById(iframeId);
    const doc = tinyMceIframeEl.contentDocument;

    observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeName === 'IMG') {
            const src = node.getAttribute('src');
            addImage(src);
          }
        });
        mutation.removedNodes.forEach((node) => {
          if (node.nodeName === 'IMG') {
            const src = node.getAttribute('src');
            removeImage(src);
          }
        });
      });
    });

    // 监听整个 body 的子节点变动
    observer.observe(doc.body, {
      childList: true,
      subtree: true
    });
  }

  function removeImage(src) {
    if (!src) return;
    imgList.value = imgList.value.filter((item) => !src.includes(item.filePath));
    emit('img-change', imgList.value);
  }

  function addImage(src) {
    if (!src) return;
    const data = uploadedImageList.find((item) => src.includes(item.filePath));
    if (!data) return;
    imgList.value.push(data);
    emit('img-change', imgList.value);
  }

  return {
    listenToDeleteImages
  };
};
