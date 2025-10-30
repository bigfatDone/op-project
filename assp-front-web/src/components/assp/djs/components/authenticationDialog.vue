<template>
  <div class="authenticationDialog">
    <el-dialog
      title="所属认证"
      :visible.sync="dialogVisible"
      :width="`${dialogWidth}px`"
      v-loading="loading"
    >
      <div class="authenticationBox">
        <div class="infoMedal">
          <div class="leftArrow">
            <i
              class="el-icon-arrow-left"
              :class="{ eeeArrow: currentIndex < 1 }"
              @click="handleArrow(-1)"
            ></i>
          </div>
          <div class="medalName">
            <div>
              <img
                class="medalImg"
                v-if="getMedalImg(currentData)"
                :src="`${ossPath}/${getMedalImg(currentData)}`"
                alt=""
              />
            </div>
            <div class="authName">{{ currentData.authName }}</div>
          </div>
          <div class="rightArrow">
            <i
              class="el-icon-arrow-right"
              :class="{ eeeArrow: currentIndex > dataList.length - 2 }"
              @click="handleArrow(1)"
            ></i>
          </div>
        </div>
        <div class="bannerHeader">
          <span class="bannerTitle">
            <span class="leftLine"></span>
            <span class="bannerName">认证证书</span>
            <span class="rightLine"></span>
          </span>
        </div>
        <el-carousel
          v-if="
            currentData.authCertificate && currentData.authCertificate.length
          "
          ref="carousel"
          :autoplay="false"
          arrow="always"
          indicator-position="
            outside
          "
          height="330px"
          class="elBanner"
        >
          <el-carousel-item
            v-for="(item, index) in currentData.authCertificate"
            :key="index"
          >
            <el-image
              class="certificateImg"
              :src="`${ossPath}/${item.path}`"
              alt=""
              :preview-src-list="[`${ossPath}/${item.path}`]"
            >
            </el-image>
          </el-carousel-item>
        </el-carousel>
        <div class="profileHeader">
          <span class="profileTitle">
            <span class="leftLine"></span>
            <span class="profileName">认证简介</span>
            <span class="rightLine"></span>
          </span>
        </div>

        <div v-html="currentData.authProfile"></div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import req from "@/request";
export default {
  name: "authenticationDialog",
  props: {
    dataList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      dialogVisible: false,
      ossPath: req.getContext().oss,
      dialogWidth: 600,
      currentIndex: 0,
      currentData: {},
      loading: false
    };
  },
  methods: {
    showDialog(index) {
      this.dialogVisible = true;
      this.currentIndex = index;
      this.currentData = this.dataList[index];
    },
    getMedalImg(item) {
      let authMedalImg = "";
      if (item.authMedal && item.authMedal.length) {
        authMedalImg = item.authMedal[0].path;
      }
      return authMedalImg;
    },
    handleArrow(qty) {
      let currentIndex = this.currentIndex;
      this.currentIndex = currentIndex + qty;
      if (
        this.currentIndex + qty < -1 ||
        this.currentIndex + qty > this.dataList.length
      ) {
        this.currentIndex = currentIndex;
        return;
      }
      this.loading = true;
      this.currentData = this.dataList[this.currentIndex];
      setTimeout(() => {
        this.loading = false;
      }, 200);
    }
  }
};
</script>

<style lang="scss" scoped>
.authenticationDialog {
  .authenticationBox {
    height: 70vh;
    overflow-x: hidden;
    overflow-y: scroll;
  }
  .infoMedal {
    display: flex;
    justify-content: space-between;
    .leftArrow,
    .rightArrow {
      font-size: 30px;
    }
    .medalName {
      text-align: center;
      font-size: 14px;
      color: #333;
      font-weight: bold;
      .medalImg {
        height: 50px;
        margin-right: 20px;
      }
      .authName {
        font-size: 20px;
        padding: 10px 0;
        color: #333;
      }
    }
    .eeeArrow {
      color: #eee;
      cursor: not-allowed;
    }
  }
  .certificateImg {
    ::v-deep img {
      width: calc(600px - 60px);
      height: 300px;
      object-fit: contain;
    }
  }
  .bannerHeader,
  .profileHeader {
    padding: 20px 0;
    text-align: center;
    .bannerTitle,
    .profileTitle {
      position: relative;
    }
    .leftLine,
    .rightLine {
      display: inline-block;
      width: 40px;
      height: 1px;
      border-radius: 3px;
      background-color: #d8d8d8;
    }
    .leftLine {
      position: absolute;
      left: 0;
      transform: translate(-140%, 15px);
    }
    .rightLine {
      position: absolute;
      right: 0;
      transform: translate(140%, 15px);
    }
    .bannerName,
    .profileName {
      color: #333;
      font-size: 24px;
      font-weight: bold;
    }
  }
  .elBanner {
    ::v-deep .el-carousel__button {
      background-color: #d8d8d8;
    }
    ::v-deep .is-active {
      .el-carousel__button {
        background-color: #ff903d;
      }
    }
  }
}
</style>
