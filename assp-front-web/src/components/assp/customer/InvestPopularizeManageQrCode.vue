<template>
  <div>
    <div class="qr-code-text" @click="openCode" v-show="showQr">
      扫码关注公众号
    </div>
    <div class="qr-code-img">
      <i class="el-icon-close" @click="closeCode"></i>
      <img :src="qrCode" alt="" />
      <p><span>扫码关注</span>“欧派集团招商”微信公众号</p>
    </div>
  </div>
</template>

<script>
export default {
  name: "InvestPopularizeManageQrCode",
  components: {},
  data() {
    return {
      showQr: false,
      qrCode:
        "https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/invest/img/qrcode/qrCode.jpg"
    };
  },
  mounted() {
    this.$nextTick(() => {
      document.querySelector(".aside-container+.el-main").style.margin = "0";
      document.querySelector(".el-card__body").style.padding = "10px";
      document.querySelector(".qr-code-img").classList.add("width");
    });
  },
  methods: {
    openCode() {
      this.showQr = false;
      document.querySelector(".qr-code-img").classList.add("width");
      document.querySelector(".qr-code-img").classList.remove("nowidth");
    },
    closeCode() {
      this.showQr = true;
      document.querySelector(".qr-code-img").classList.add("nowidth");
      document.querySelector(".qr-code-img").classList.remove("width");
    }
  }
};
</script>
<style scoped>
.qr-code-text {
  position: fixed;
  right: 0;
  bottom: 150px;
  z-index: 11;
  cursor: pointer;
  width: 25px;
  text-align: center;
  border: 1px solid #909399;
  border-radius: 5px;
  padding: 5px 3px;
  padding-bottom: 20px;
  background: white;
  box-shadow: 0px 0px 0.3em #ccc;
}
.qr-code-text:after {
  content: "";
  border: 7px solid transparent;
  border-right-color: #ff6600;
  position: absolute;
  left: 3px;
  bottom: 4px;
  margin-top: -20px;
}
.qr-code-img {
  position: fixed;
  right: 0;
  bottom: 150px;
  width: 0;
  height: 180px;
  z-index: 11;
  text-align: center;
  border-radius: 5px;
  overflow: hidden;
  background: white;
}
.qr-code-img.width {
  border: 1px solid #909399;
  padding: 5px 3px;
  padding-top: 20px;
  box-shadow: 0px 0px 10px #909399;
  animation: unfold 0.6s forwards ease-in-out;
}
.qr-code-img.nowidth {
  animation: fold 0.6s forwards ease-in-out;
}
.qr-code-img img {
  width: 130px;
  height: 130px;
}
.qr-code-img i {
  position: absolute;
  right: 5px;
  top: 5px;
  cursor: pointer;
}
.qr-code-img span {
  color: #ff6600;
}
.qr-code-img p {
  margin: 5px 0;
}

@keyframes fold {
  0% {
    transform: perspective(100px) rotateY(0deg);
    width: 145px;
  }
  100% {
    transform-origin: top;
    width: 0;
    transform: perspective(100px) rotateY(-10deg);
  }
}
@keyframes unfold {
  0% {
    transform-origin: top;
    width: 0;
    transform: perspective(100px) rotateY(-10deg);
  }
  100% {
    transform: perspective(100px) rotateY(0deg);
    width: 145px;
  }
}
</style>
