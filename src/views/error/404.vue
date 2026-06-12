<template>
  <div class="wscn-http404-container">
    <div class="wscn-http404">
      <div class="pic-404">
        <img alt="404" class="pic-404__parent" src="@/assets/404_images/404.png" />
        <img alt="404" class="pic-404__child left" src="@/assets/404_images/404_cloud.png" />
        <img alt="404" class="pic-404__child mid" src="@/assets/404_images/404_cloud.png" />
        <img alt="404" class="pic-404__child right" src="@/assets/404_images/404_cloud.png" />
      </div>
      <div class="bullshit">
        <div class="bullshit__oops">404错误!</div>
        <div class="bullshit__headline">
          {{ message }}
        </div>
        <div class="bullshit__info">
          对不起，您正在寻找的页面不存在。尝试检查URL的错误，然后按浏览器上的刷新按钮或尝试在我们的应用程序中找到其他内容。
        </div>
        <router-link class="bullshit__return-home" to="/" replace> 返回首页</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
const message = computed(() => {
  return '找不到网页！';
});
</script>

<style lang="scss" scoped>
.wscn-http404-container {
  position: absolute;
  top: 40%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.wscn-http404 {
  position: relative;
  width: 1200px;
  padding: 0 50px;
  overflow: hidden;

  .pic-404 {
    position: relative;
    width: 600px;
    float: left;
    overflow: hidden;

    &__parent {
      width: 100%;
    }

    &__child {
      position: absolute;

      &.left {
        top: 17px;
        left: 220px;
        width: 80px;
        opacity: 0;
        animation-delay: 1s;
        animation-duration: 2s;
        animation-fill-mode: forwards;
        animation-name: cloud-left;
        animation-timing-function: linear;
      }

      &.mid {
        top: 10px;
        left: 420px;
        width: 46px;
        opacity: 0;
        animation-delay: 1.2s;
        animation-duration: 2s;
        animation-fill-mode: forwards;
        animation-name: cloud-mid;
        animation-timing-function: linear;
      }

      &.right {
        top: 100px;
        left: 500px;
        width: 62px;
        opacity: 0;
        animation-delay: 1s;
        animation-duration: 2s;
        animation-fill-mode: forwards;
        animation-name: cloud-right;
        animation-timing-function: linear;
      }

      @keyframes cloud-left {
        0% {
          top: 17px;
          left: 220px;
          opacity: 0;
        }

        20% {
          top: 33px;
          left: 188px;
          opacity: 1;
        }

        80% {
          top: 81px;
          left: 92px;
          opacity: 1;
        }

        100% {
          top: 97px;
          left: 60px;
          opacity: 0;
        }
      }

      @keyframes cloud-mid {
        0% {
          top: 10px;
          left: 420px;
          opacity: 0;
        }

        20% {
          top: 40px;
          left: 360px;
          opacity: 1;
        }

        70% {
          top: 130px;
          left: 180px;
          opacity: 1;
        }

        100% {
          top: 160px;
          left: 120px;
          opacity: 0;
        }
      }

      @keyframes cloud-right {
        0% {
          top: 100px;
          left: 500px;
          opacity: 0;
        }

        20% {
          top: 120px;
          left: 460px;
          opacity: 1;
        }

        80% {
          top: 180px;
          left: 340px;
          opacity: 1;
        }

        100% {
          top: 200px;
          left: 300px;
          opacity: 0;
        }
      }
    }
  }

  .bullshit {
    position: relative;
    width: 300px;
    padding: 30px 0;
    float: left;
    overflow: hidden;

    &__oops {
      font-size: 32px;
      font-weight: bold;
      line-height: 40px;
      color: #1482f0;
      opacity: 0;
      animation-duration: 0.5s;
      animation-fill-mode: forwards;
      animation-name: slide-up;
      margin-bottom: 20px;
    }

    &__headline {
      font-size: 20px;
      font-weight: bold;
      line-height: 24px;
      color: #222;
      opacity: 0;
      animation-delay: 0.1s;
      animation-duration: 0.5s;
      animation-fill-mode: forwards;
      animation-name: slide-up;
      margin-bottom: 10px;
    }

    &__info {
      font-size: 13px;
      line-height: 21px;
      color: grey;
      opacity: 0;
      animation-delay: 0.2s;
      animation-duration: 0.5s;
      animation-fill-mode: forwards;
      animation-name: slide-up;
      margin-bottom: 30px;
    }

    &__return-home {
      display: block;
      width: 110px;
      height: 36px;
      font-size: 14px;
      line-height: 36px;
      color: #fff;
      text-align: center;
      background: #1482f0;
      border-radius: 100px;
      opacity: 0;
      animation-delay: 0.3s;
      animation-duration: 0.5s;
      animation-fill-mode: forwards;
      animation-name: slide-up;
      cursor: pointer;
      float: left;
    }

    @keyframes slide-up {
      0% {
        opacity: 0;
        transform: translateY(60px);
      }

      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }
  }
}
</style>
