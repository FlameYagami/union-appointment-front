<template>
  <div
    :style="{
      '--img-width': setSize.imgWidth,
      '--img-height': setSize.imgHeight,
      '--v-space': vSpace + 'px',
      '--left-bar-border-color': leftBarBorderColor
    }"
    class="verify-slide"
  >
    <div v-if="!backImgBase" class="verify-slide__error">
      <p class="verify-slide__error-text">{{ errorMsg }}</p>
    </div>
    <div v-if="type === '2'" class="verify-img-out">
      <div class="verify-img-panel">
        <img :src="'data:image/png;base64,' + backImgBase" alt="" />
        <div v-show="showRefresh" class="verify-refresh" @click="refresh">
          <i class="iconfont icon-refresh"></i>
        </div>
        <transition name="tips">
          <span v-if="tipWords" :class="passFlag ? 'suc-bg' : 'err-bg'" class="verify-tips">{{ tipWords }}</span>
        </transition>
      </div>
      <div
        v-if="type === '2'"
        :style="{ width: verifySubBlockWidth + 'px', height: setSize.imgHeight, left: moveBlockLeft }"
        class="verify-sub-block"
      >
        <img
          :src="'data:image/png;base64,' + blockBackImgBase"
          alt=""
          style="display: block; width: 100%; height: 100%"
        />
      </div>
    </div>
    <!-- 公共部分 -->
    <div
      :style="{ width: setSize.barWidth, height: setSize.barHeight, 'line-height': setSize.barHeight }"
      class="verify-bar-area"
    >
      <span class="verify-msg" v-text="text"></span>
      <div
        :style="{
          width: leftBarWidth !== undefined ? leftBarWidth : setSize.barHeight,
          height: setSize.barHeight,
          borderColor: leftBarBorderColor,
          transaction: transitionWidth
        }"
        class="verify-left-bar"
      >
        <span class="verify-msg" v-text="finishText"></span>
        <div
          ref="verifyMoveBlockRef"
          :style="{
            width: setSize.blockWidth,
            height: setSize.blockHeight,
            backgroundColor: moveBlockBackgroundColor,
            left: leftBarWidth,
            transition: transitionLeft
          }"
          class="verify-move-block"
          @mousedown="start"
          @touchstart="start"
        >
          <i :class="['verify-icon iconfont', iconClass]" :style="{ color: iconColor }"></i>
        </div>
      </div>
    </div>
  </div>
</template>
<script type="text/babel">
import { computed, getCurrentInstance, nextTick, onMounted, reactive, ref, toRefs, watch } from 'vue';

import { $moment } from '@/plugin/tool.js';
import { handleDecryptData, handleEncryptData, encodeBase64 } from '@/utils/network/crypto.js';

/**
 * VerifySlide
 * @description 滑块
 * */
import { reqCheck, reqGet } from './../api/index.js';

import { resetSize } from '../utils/util.js';

export default {
  name: 'VerifySlide',
  props: {
    captchaType: {
      type: String
    },
    type: {
      type: String,
      default: '1'
    }, //弹出式pop，固定fixed
    mode: {
      type: String,
      default: 'fixed'
    },
    vSpace: {
      type: Number,
      default: 5
    },
    explain: {
      type: String,
      default: '向右滑动完成验证'
    }, // 图片尺寸
    imgSize: {
      type: Object,
      default() {
        return {
          width: '310px',
          height: '155px'
        };
      }
    }, // 滑块尺寸
    blockSize: {
      type: Object,
      default() {
        return {
          width: '40px',
          height: '40px'
        };
      }
    }, // 滑道尺寸
    barSize: {
      type: Object,
      default() {
        return {
          width: null,
          height: '40px'
        };
      }
    }
  },
  setup(props, context) {
    const { mode, type, explain } = toRefs(props);
    const { proxy } = getCurrentInstance();
    // 滑块元素
    const verifyMoveBlockRef = ref(null);
    // 是否开始移动滑块
    const isStartMove = ref(false);
    const aesKey = ref(''),
      aesIv = ref(''),
      passFlag = ref(''), //是否通过的标识
      backImgBase = ref(''), //验证码背景图片
      blockBackImgBase = ref(''), //验证滑块的背景图片
      backToken = ref(''), //后端返回的唯一token值
      startMoveTime = ref(''), //移动开始的时间
      endMoveTime = ref(''), //移动结束的时间
      tipsBackColor = ref(''), //提示词的背景颜色
      tipWords = ref(''),
      text = ref(''),
      finishText = ref(''),
      setSize = reactive({
        imgHeight: 0,
        imgWidth: 0,
        barHeight: 0,
        barWidth: 0,
        blockWidth: 0,
        blockHeight: 0
      }),
      top = ref(0),
      left = ref(0),
      moveBlockLeft = ref(undefined),
      leftBarWidth = ref(undefined), // 移动中样式
      moveBlockBackgroundColor = ref(undefined),
      leftBarBorderColor = ref('#DDDDDD'),
      iconColor = ref(undefined),
      iconClass = ref('icon-right'),
      showRefresh = ref(true),
      transitionLeft = ref(''),
      transitionWidth = ref(''),
      startLeft = ref(0),
      startRight = ref(0),
      errorMsg = ref('');

    const barArea = computed(() => {
      return proxy.$el.querySelector('.verify-bar-area');
    });

    // 滑动图片的宽度
    const verifySubBlockWidth = computed(() => Math.floor((parseInt(setSize.imgWidth) * 47) / 310));

    function init() {
      text.value = explain.value;
      getPictrue();
      nextTick(() => {
        const { imgHeight, imgWidth, barHeight, barWidth, blockHeight, blockWidth } = resetSize(proxy);
        setSize.imgHeight = imgHeight;
        setSize.imgWidth = imgWidth;
        setSize.barHeight = barHeight;
        setSize.barWidth = barWidth;
        setSize.blockWidth = blockWidth;
        setSize.blockHeight = blockHeight;

        proxy.$parent.$emit('ready', proxy);
      });

      // 移除事件监听
      window.removeEventListener('touchmove', move);
      window.removeEventListener('mousemove', move);
      window.removeEventListener('touchend', end);
      window.removeEventListener('mouseup', end);

      // 添加事件监听
      window.addEventListener('touchmove', move);
      window.addEventListener('mousemove', move);
      window.addEventListener('touchend', end);
      window.addEventListener('mouseup', end);
    }

    watch(type, () => {
      init();
    });
    onMounted(() => {
      // 禁止拖拽
      init();
      proxy.$el.onselectstart = function () {
        return false;
      };
    });

    onBeforeUnmount(() => {
      window.removeEventListener('touchmove', move);
      window.removeEventListener('mousemove', move);
      window.removeEventListener('touchend', end);
      window.removeEventListener('mouseup', end);
    });

    //鼠标按下
    function start(e) {
      isStartMove.value = true;
      // e = e || window
      let x;
      if (!e.touches) {
        //兼容PC端
        x = e.clientX;
      } else {
        //兼容移动端
        x = e.touches[0].pageX;
      }
      startLeft.value = Math.floor(x - verifyMoveBlockRef.value.getBoundingClientRect().left);
      startRight.value = Math.floor(x - verifyMoveBlockRef.value.getBoundingClientRect().right);
      startMoveTime.value = $moment().valueOf(); //开始滑动的时间
      text.value = '';
      moveBlockBackgroundColor.value = '#337AB7';
      leftBarBorderColor.value = '#337AB7';
      iconColor.value = '#FFFFFF';
      e.stopPropagation();
    }

    //鼠标移动
    function move(e) {
      if (!isStartMove.value) return;
      let x;
      if (!e.touches) {
        //兼容PC端
        x = e.clientX;
      } else {
        //兼容移动端
        x = e.touches[0].pageX;
      }
      const { left: bar_area_left } = barArea.value.getBoundingClientRect();
      let move_block_left = x - bar_area_left - startLeft.value; //小方块相对于父元素的left值

      if (move_block_left <= 0) move_block_left = 0;
      if (move_block_left >= parseInt(setSize.imgWidth) - verifySubBlockWidth.value) {
        move_block_left = parseInt(setSize.imgWidth) - verifySubBlockWidth.value;
      }
      //拖动后小方块的left值
      moveBlockLeft.value = move_block_left + 'px';
      leftBarWidth.value = move_block_left + getBlockOffset() + 'px';
    }

    //鼠标松开
    function end() {
      if (!isStartMove.value) return;
      isStartMove.value = false;
      endMoveTime.value = $moment().valueOf();
      //判断是否重合
      let moveLeftDistance = parseInt((moveBlockLeft.value || '0').replace('px', ''));
      moveLeftDistance = (moveLeftDistance * 310) / parseInt(setSize.imgWidth);
      const data = {
        // captchaType: captchaType.value,
        pointJson: handleEncryptData(
          JSON.stringify({
            x: moveLeftDistance,
            y: 5.0
          }),
          aesKey.value,
          aesIv.value
        ),
        checkId: backToken.value
      };
      reqCheck(data)
        .then((res) => {
          errorMsg.value = res.msg;
          if (res.code === 1) {
            moveBlockBackgroundColor.value = '#5CB85C';
            leftBarBorderColor.value = '#5CB85C';
            iconColor.value = '#FFFFFF';
            iconClass.value = 'icon-check';
            showRefresh.value = false;
            if (mode.value === 'pop') {
              setTimeout(() => {
                proxy.$parent.clickShow = false;
                refresh();
              }, 1500);
            }
            passFlag.value = true;
            tipWords.value = `${((endMoveTime.value - startMoveTime.value) / 1000).toFixed(2)}秒验证成功`;
            const verificationEncrypt = handleEncryptData(
              backToken.value +
                '---' +
                JSON.stringify({
                  x: moveLeftDistance,
                  y: 5.0
                }),
              aesKey.value,
              aesIv.value
            );
            const captchaVerification = encodeBase64(verificationEncrypt);
            setTimeout(() => {
              tipWords.value = '';
              proxy.$parent.closeBox();
              proxy.$parent.$emit('success', { captchaVerification });
            }, 1000);
          }
          // else {
          //   moveBlockBackgroundColor.value = '#d9534f'
          //   leftBarBorderColor.value = '#d9534f'
          //   iconColor.value = '#fff'
          //   iconClass.value = 'icon-close'
          //   passFlag.value = false
          //   setTimeout(function () {
          //     refresh();
          //   }, 1500);
          //   proxy.$parent.$emit('error', proxy)
          //   tipWords.value = res.msg
          //   setTimeout(() => {
          //     tipWords.value = ""
          //   }, 1000)
          // }
        })
        .catch((error) => {
          moveBlockBackgroundColor.value = '#D9534F';
          leftBarBorderColor.value = '#D9534F';
          iconColor.value = '#FFFFFF';
          iconClass.value = 'icon-close';
          passFlag.value = false;
          setTimeout(function () {
            refresh();
          }, 1500);
          proxy.$parent.$emit('error', proxy);
          // tipWords.value = res.msg
          // tipWords.value = "验证码校验失败"
          setTimeout(() => {
            tipWords.value = '';
          }, 1000);
        });
    }

    /**
     * 获取 滑动块相对于 滑动图片的位移偏差
     * @returns {number}
     */
    function getBlockOffset() {
      const sub_block_offset = verifySubBlockWidth.value - parseInt(setSize.blockWidth);
      const bar_block_offset = parseInt(setSize.barWidth) - parseInt(setSize.blockWidth);
      return Math.ceil((parseInt(moveBlockLeft.value) / bar_block_offset) * sub_block_offset);
    }

    const refresh = () => {
      showRefresh.value = true;
      finishText.value = '';

      transitionLeft.value = 'left .3s';
      moveBlockLeft.value = 0;

      leftBarWidth.value = undefined;
      transitionWidth.value = 'width .3s';

      leftBarBorderColor.value = '#DDDDDD';
      moveBlockBackgroundColor.value = '#FFFFFF';
      iconColor.value = '#000000';
      iconClass.value = 'icon-right';

      getPictrue();
      setTimeout(() => {
        transitionWidth.value = '';
        transitionLeft.value = '';
        text.value = explain.value;
      }, 300);
    };

    // 请求背景图片和验证图片
    function getPictrue() {
      // let data = {
      //   captchaType: captchaType.value
      // }
      reqGet().then((res) => {
        errorMsg.value = res.msg;
        if (res.code === 1) {
          backImgBase.value = res.data.backgroundImage;
          blockBackImgBase.value = res.data.slideBlockImage;
          backToken.value = res.data.checkId;
          const secretKeyDecrypt = handleDecryptData(res.data.secretKey);
          if (!secretKeyDecrypt) {
            tipWords.value = '请求数据失败3';
            return;
          }
          const secretKeyArr = secretKeyDecrypt.split('|');
          if (secretKeyArr.length !== 2) {
            tipWords.value = '请求数据失败4';
            return;
          }
          aesKey.value = secretKeyArr[0];
          aesIv.value = secretKeyArr[1];
        } else {
          tipWords.value = res.msg;
        }
      });
    }

    return {
      aesKey,
      aesIv,
      passFlag, //是否通过的标识
      backImgBase, //验证码背景图片
      blockBackImgBase, //验证滑块的背景图片
      backToken, //后端返回的唯一token值
      startMoveTime, //移动开始的时间
      endMoveTime, //移动结束的时间
      tipsBackColor, //提示词的背景颜色
      tipWords,
      errorMsg,
      text,
      finishText,
      setSize,
      top,
      left,
      moveBlockLeft,
      leftBarWidth, // 移动中样式
      moveBlockBackgroundColor,
      leftBarBorderColor,
      iconColor,
      iconClass,
      showRefresh,
      transitionLeft,
      transitionWidth,
      barArea,
      verifyMoveBlockRef,
      verifySubBlockWidth,
      refresh,
      start
    };
  }
};
</script>

<style lang="scss" scoped>
.verify-slide {
  position: relative;
  width: var(--img-width);

  .verify-slide__error {
    position: absolute;
    left: -3%;
    z-index: 999999;
    width: 106%;
    height: 16rem;
    background: #fff;

    .verify-slide__error-text {
      line-height: 10rem;
      color: orangered;
      text-align: center;
    }
  }

  .verify-img-out {
    position: relative;
    height: var(--img-height);
    margin-bottom: var(--v-space);

    &::after {
      display: block;
      clear: both;
      content: '';
    }

    .verify-img-panel {
      width: var(--img-width);
      height: var(--img-height);
      border: 0;

      img {
        width: 100%;
        height: 100%;
      }
    }

    .verify-sub-block {
      position: absolute;
      top: 0;
    }
  }

  .verify-bar-area {
    border: 0;
    border-radius: 0;
    box-shadow: 0 0 0 1px #ddd inset;

    .verify-left-bar {
      top: 0;
      left: 0;
      border: 0;
      box-shadow: 0 0 0 1px var(--left-bar-border-color) inset;
      box-sizing: content-box;

      .verify-move-block {
        border-radius: 0;
      }
    }
  }
}
</style>
