<template>
  <div :id="domId" class="djsPoster">
    <div class="djsAvatar">
      <div
        class="djsAvatarMask"
        :style="{ backgroundImage: `url(${userPhoto})` }"
      ></div>
      <img :src="userPhoto" @load="setPosterImg" />
    </div>
    <div
      :class="
        `djsName ${isChinese(data.djsInfo.fullName) ? 'djsNameChinese' : ''}`
      "
    >
      {{ data.djsInfo.fullName }}
    </div>
    <div class="djsInfo">手机号码: {{ data.djsInfo.mobile }}</div>
    <div class="djsInfo">{{ introduce }}</div>
    <div style="margin: 10px 0">
      <el-image
        style="width: 150px; height: 150px"
        :src="djsQrcode"
        fit="cover"
      ></el-image>
    </div>
    <div class="djsInfo djTypes">
      <div>服务类型:</div>
      <div
        v-for="(item, index) in data.djsInfo.djsServiceInfoList"
        :key="index"
      >
        {{ item.seleBtnName }}
      </div>
    </div>
  </div>
</template>
<script>
export default {
  props: {
    domId: {
      type: String,
      default: "disPoster"
    }
  },
  data() {
    return {
      data: { djsInfo: { djsServiceInfoList: [] } },
      userPhoto: "",
      djsQrcode: "",
      setPosterFunc: null,
      introduce:
        "集团认证点将老师，精通家居营销/设计理论实践热门讲师，帮扶经销商创佳绩欢迎扫码了解，快速发起点将"
    };
  },
  methods: {
    initPoster(data, userPhoto, djsQrcode, func) {
      this.data = data;
      if (userPhoto == "/img/u833.png") {
        this.userPhoto = userPhoto;
      } else {
        this.fetchImage(userPhoto);
      }
      this.djsQrcode = djsQrcode;
      if (!this.setPosterFunc) this.setPosterFunc = func;
    },
    fetchImage(url, type) {
      let that = this;
      fetch(url)
        .then(response => response.blob())
        .then(blob => {
          return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
        })
        .then(dataUrl => {
          that.userPhoto = dataUrl;
        })
        .catch(error => {
          console.error("Error:", error);
          if (!type) {
            that.fetchImage(
              "https://opyx-mtds-pro.oss-cn-shenzhen.aliyuncs.com/" +
                that.data.djsInfo.photo,
              1
            );
          } else {
            that.setPosterFunc && that.setPosterFunc(-1);
          }
        });
    },
    setPosterImg() {
      this.setPosterFunc && this.setPosterFunc();
    },
    isChinese(text) {
      if (!text) return false;
      for (let i = 0; i < text.length; i++) {
        const charCode = text.charCodeAt(i);
        if (charCode >= 0x4e00 && charCode <= 0x9fff) {
          return true;
        }
      }
      return false;
    }
  }
};
</script>

<style scoped lang="scss">
.djsPoster {
  z-index: -1111;
  position: fixed;
  top: 0;
  left: 0;
  box-sizing: border-box;
  width: 620px;
  height: 930px;
  padding: 55px 151px 0 146px;
  background: url(../../../../assets/img/basePoster.jpg) 100%/100%;
  > div {
    box-sizing: border-box;
    overflow: hidden;
    width: 100%;
    text-align: center;
  }
  .djsAvatar {
    height: 323px;
  }
  .djsAvatarMask {
    width: 100%;
    height: 100%;
    background-size: cover;
  }
  .djsName {
    height: 48px;
    margin-top: -19px;
    margin-bottom: 15px;
    line-height: 48px;
    background-color: #e6b661;
    font-size: 28px;
    font-weight: bold;
    font-family: "Microsoft YaHei", "微软雅黑", "Microsoft JhengHei", "华文细黑",
      STHeiti, MingLiu, sans-serif;
    transform: skewY(-4.2deg);
  }
  .djsNameChinese {
    padding-left: 18px;
    letter-spacing: 18px;
  }
  .djsInfo {
    color: white;
    font-size: 18px;
    line-height: 36px;
  }
  .djTypes {
    text-align: left;
    padding: 0 20px;
  }
}
</style>
