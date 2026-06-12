<template>
  <div style="position: relative">
    <div class="verify-img-out">
      <div
        :style="{
          width: setSize.imgWidth,
          height: setSize.imgHeight,
          'background-size': setSize.imgWidth + ' ' + setSize.imgHeight,
          'margin-bottom': vSpace + 'px'
        }"
        class="verify-img-panel"
      >
        <div v-show="showRefresh" class="verify-refresh" style="z-index: 3" @click="refresh">
          <i class="iconfont icon-refresh"></i>
        </div>
        <img
          ref="canvas"
          :src="'data:image/png;base64,' + pointBackImgBase"
          alt=""
          style="display: block; width: 100%; height: 100%"
          @click="bindingClick ? canvasClick($event) : undefined"
        />

        <div
          v-for="(tempPoint, index) in tempPoints"
          :key="index"
          :style="{
            'background-color': '#1ABD6C',
            color: '#FFFFFF',
            'z-index': 9999,
            width: '20px',
            height: '20px',
            'text-align': 'center',
            'line-height': '20px',
            'border-radius': '50%',
            position: 'absolute',
            top: parseInt(tempPoint.y - 10) + 'px',
            left: parseInt(tempPoint.x - 10) + 'px'
          }"
          class="point-area"
        >
          {{ index + 1 }}
        </div>
      </div>
    </div>
    <!-- 'height': this.barSize.height, -->
    <div
      :style="{
        width: setSize.imgWidth,
        color: barAreaColor,
        'border-color': barAreaBorderColor,
        'line-height': barSize.height
      }"
      class="verify-bar-area"
    >
      <span class="verify-msg">{{ text }}</span>
    </div>
  </div>
</template>
<script type="text/babel">
import { getCurrentInstance, nextTick, onMounted, reactive, ref, toRefs } from 'vue';

import { handleDecryptData, handleEncryptData, encodeBase64 } from '@/utils/network/crypto.js';

import { reqCheck, reqGet } from './../api/index.js';
/**
 * VerifyPoints
 * @description 点选
 * */
import { resetSize } from './../utils/util.js';

export default {
  name: 'VerifyPoints',
  props: {
    //弹出式pop，固定fixed
    mode: {
      type: String,
      default: 'fixed'
    },
    captchaType: {
      type: String
    }, //间隔
    vSpace: {
      type: Number,
      default: 5
    },
    imgSize: {
      type: Object,
      default() {
        return {
          width: '310px',
          height: '155px'
        };
      }
    },
    barSize: {
      type: Object,
      default() {
        return {
          width: '310px',
          height: '40px'
        };
      }
    }
  },
  setup(props, context) {
    const { mode, captchaType, vSpace, imgSize, barSize } = toRefs(props);
    const { proxy } = getCurrentInstance();
    const aesKey = ref(''),
      aesIv = ref(''), //后端返回的ase加密秘钥
      checkNum = ref(3), //默认需要点击的字数
      fontPos = reactive([]), //选中的坐标信息
      checkPosArr = reactive([]), //用户点击的坐标
      num = ref(1), //点击的记数
      pointBackImgBase = ref(''), //后端获取到的背景图片
      poinTextList = reactive([]), //后端返回的点击字体顺序
      backToken = ref(''), //后端返回的token值
      setSize = reactive({
        imgHeight: 0,
        imgWidth: 0,
        barHeight: 0,
        barWidth: 0
      }),
      tempPoints = reactive([]),
      text = ref(''),
      barAreaColor = ref(undefined),
      barAreaBorderColor = ref(undefined),
      showRefresh = ref(true),
      bindingClick = ref(true);

    const init = () => {
      //加载页面
      fontPos.splice(0, fontPos.length);
      checkPosArr.splice(0, checkPosArr.length);
      num.value = 1;
      getPictrue();
      nextTick(() => {
        const { imgHeight, imgWidth, barHeight, barWidth } = resetSize(proxy);
        setSize.imgHeight = imgHeight;
        setSize.imgWidth = imgWidth;
        setSize.barHeight = barHeight;
        setSize.barWidth = barWidth;
        proxy.$parent.$emit('ready', proxy);
      });
    };
    onMounted(() => {
      // 禁止拖拽
      init();
      proxy.$el.onselectstart = function () {
        return false;
      };
    });
    const canvas = ref(null);
    const canvasClick = (e) => {
      checkPosArr.push(getMousePos(canvas, e));
      if (num.value === checkNum.value) {
        num.value = createPoint(getMousePos(canvas, e));
        //按比例转换坐标值
        const arr = pointTransfrom(checkPosArr, setSize);
        checkPosArr.length = 0;
        checkPosArr.push(...arr);
        //等创建坐标执行完
        setTimeout(() => {
          // var flag = this.comparePos(this.fontPos, this.checkPosArr);
          //发送后端请求
          const verificationEncrypt = handleEncryptData(
            backToken.value + '---' + JSON.stringify(checkPosArr),
            aesKey.value,
            aesIv.value
          );
          const data = {
            captchaType: captchaType.value,
            pointJson: handleEncryptData(JSON.stringify(checkPosArr), aesKey.value, aesIv.value),
            checkId: backToken.value
          };
          const captchaVerification = encodeBase64(verificationEncrypt);
          reqCheck(data).then((res) => {
            if (res.code === 1) {
              barAreaColor.value = '#4CAE4C';
              barAreaBorderColor.value = '#5CB85C';
              text.value = '验证成功';
              bindingClick.value = false;
              if (mode.value === 'pop') {
                setTimeout(() => {
                  proxy.$parent.clickShow = false;
                  refresh();
                }, 1500);
              }
              proxy.$parent.closeBox();
              proxy.$parent.$emit('success', { captchaVerification });
            } else {
              proxy.$parent.$emit('error', proxy);
              barAreaColor.value = '#D9534F';
              barAreaBorderColor.value = '#D9534F';
              text.value = res.msg;
              setTimeout(() => {
                refresh();
              }, 1500);
            }
          });
        }, 400);
      }
      if (num.value < checkNum.value) {
        num.value = createPoint(getMousePos(canvas, e));
      }
    };
    //获取坐标
    const getMousePos = function (obj, e) {
      const x = e.offsetX;
      const y = e.offsetY;
      return {
        x,
        y
      };
    };
    //创建坐标点
    const createPoint = function (pos) {
      tempPoints.push({ ...pos });
      return num.value + 1;
    };
    const refresh = function () {
      tempPoints.splice(0, tempPoints.length);
      barAreaColor.value = '#000000';
      barAreaBorderColor.value = '#DDDDDD';
      bindingClick.value = true;
      fontPos.splice(0, fontPos.length);
      checkPosArr.splice(0, checkPosArr.length);
      num.value = 1;
      getPictrue();
      text.value = '验证失败';
      showRefresh.value = true;
    };

    // 请求背景图片和验证图片
    function getPictrue() {
      const data = {
        captchaType: captchaType.value
      };
      reqGet(data).then((res) => {
        if (res.code === 1) {
          pointBackImgBase.value = res.data.backgroundImage;
          backToken.value = res.data.checkId;
          poinTextList.value = res.data.wordList;
          text.value = '请依次点击【' + poinTextList.value.join('，') + '】';
          const secretKeyDecrypt = handleDecryptData(res.data.secretKey);
          if (!secretKeyDecrypt) {
            text.value = '请求数据失败1';
            return;
          }
          const secretKeyArr = secretKeyDecrypt.split('|');
          if (secretKeyArr.length !== 2) {
            text.value = '请求数据失败2';
            return;
          }
          aesKey.value = secretKeyArr[0];
          aesIv.value = secretKeyArr[1];
        } else {
          text.value = res.msg;
        }
      });
    }

    //坐标转换函数
    const pointTransfrom = function (pointArr, imgSize) {
      const newPointArr = pointArr.map((p) => {
        const x = Math.round((310 * p.x) / parseInt(imgSize.imgWidth));
        const y = Math.round((155 * p.y) / parseInt(imgSize.imgHeight));
        return {
          x,
          y
        };
      });
      return newPointArr;
    };
    return {
      aesKey,
      aesIv,
      checkNum,
      fontPos,
      checkPosArr,
      num,
      pointBackImgBase,
      poinTextList,
      backToken,
      setSize,
      tempPoints,
      text,
      barAreaColor,
      barAreaBorderColor,
      showRefresh,
      bindingClick,
      init,
      canvas,
      canvasClick,
      getMousePos,
      createPoint,
      refresh,
      getPictrue,
      pointTransfrom
    };
  }
};
</script>
