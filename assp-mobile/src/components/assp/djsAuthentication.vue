<template>
  <div class="djsAuthentication">
    <HeaderBar> <span slot="title">点将师认证</span> </HeaderBar>
    <div class="content">
      <div class="authenticationBox" v-if="authenticationList.length">
        <div class="authenticationHeader">
          <div class="leftArrow">
            <i
              class="el-icon-arrow-left"
              :class="{ eeeArrow: currentIndex < 1 }"
              @click="handleArrow(-1)"
            ></i>
          </div>
          <div class="medalName op-nowrap">
            <div>
              <img
                class="medalImg"
                v-if="getMedalImg(currentData)"
                :src="`${ossPath}/${getMedalImg(currentData)}`"
                alt=""
              />
            </div>
            <div class="authName op-nowrap">
              {{ currentData.authName }}
            </div>
          </div>
          <div class="rightArrow">
            <i
              class="el-icon-arrow-right"
              :class="{
                eeeArrow: currentIndex > authenticationList.length - 2
              }"
              @click="handleArrow(1)"
            ></i>
          </div>
        </div>
        <div class="authenticationBanner">
          <div class="bannerHeader">
            <span class="bannerTitle">
              <span class="leftLine"></span>
              <span class="bannerName">认证证书</span>
              <span class="rightLine"></span>
            </span>
          </div>
          <van-swipe class="vanBanner">
            <van-swipe-item v-for="(item, index) in bannerList" :key="index">
              <img
                class="bannerImg"
                :src="item.img"
                @click.stop="toViewImg(index)"
              />
            </van-swipe-item>
          </van-swipe>
        </div>
        <div class="authenticationProfile">
          <div class="profileHeader">
            <span class="profileTitle">
              <span class="leftLine"></span>
              <span class="profileName">认证简介</span>
              <span class="rightLine"></span>
            </span>
          </div>
          <div class="authProfile" v-html="currentData.authProfile"></div>
        </div>
        <div class="zhanwei"></div>
      </div>
    </div>
    <el-dialog
      title="全屏预览"
      :visible.sync="fullBanner"
      width="100%"
      :fullscreen="true"
      :destroy-on-close="true"
      class="vanBanneDialog"
    >
      <van-swipe class="vanBanner" :initial-swipe="initialSwipe">
        <van-swipe-item v-for="(item, index) in bannerList" :key="index">
          <img class="fullBannerImg" :src="item.img" />
        </van-swipe-item>
      </van-swipe>
    </el-dialog>
  </div>
</template>

<script>
import req from "@/request";
import Vue from "vue";
import { Swipe, SwipeItem } from "vant";

Vue.use(Swipe);
Vue.use(SwipeItem);
export default {
  name: "authenticationDialog",
  data() {
    return {
      portal: req.getContext().portal,
      ossPath: window.context.oss,
      dialogVisible: false,
      initialIndex: 0,
      authenticationList: [],
      bannerList: [],
      currentData: {},
      currentIndex: 0,
      fullBanner: false,
      initialSwipe: 2
    };
  },
  methods: {
    getAuthenticationList() {
      let ajaxParams = {
        querys: [
          {
            property: "djs_id",
            value: this.$route.query.id,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ]
      };
      req
        .post("${portal}/assp/djAuthentication/v1/listJson", ajaxParams)
        .then(res => {
          if (res.data.status) {
            if (res.data.data.rows && res.data.data.rows.length) {
              res.data.data.rows.forEach(item => {
                item.authMedal = JSON.parse(item.authMedal);
                item.authCertificate = JSON.parse(item.authCertificate);
              });
            }
            this.authenticationList = res.data.data.rows;
            this.currentData = this.authenticationList[this.currentIndex];
            this.getBannerList();
          }
        });
    },
    getBannerList() {
      let bannerList = [];
      if (
        this.currentData.authCertificate &&
        this.currentData.authCertificate.length
      ) {
        this.currentData.authCertificate.forEach(item => {
          bannerList.push({
            img: `${this.ossPath}${item.ossKey}`
          });
        });
      }
      this.bannerList = bannerList;
    },
    handleArrow(qty) {
      let currentIndex = this.currentIndex;
      this.currentIndex = currentIndex + qty;
      if (
        this.currentIndex + qty < -1 ||
        this.currentIndex + qty > this.authenticationList.length
      ) {
        this.currentIndex = currentIndex;
        return;
      }
      this.$toast.loading({
        duration: 0,
        message: "加载中",
        forbidClick: true
      });
      this.currentData = this.authenticationList[this.currentIndex];
      console.log(this.currentIndex, this.currentData);
      this.getBannerList();
      setTimeout(() => {
        this.$toast.clear();
      }, 50);
    },
    getMedalImg(item) {
      let authMedalImg = "";
      if (item.authMedal && item.authMedal.length) {
        authMedalImg = item.authMedal[0].path;
      }
      return authMedalImg;
    },
    toViewImg(index) {
      this.fullBanner = true;
      this.initialSwipe = index;
    },
    onRefresh() {
      // this.initData();
    },
    initData() {
      this.currentIndex = Number(this.$route.query.index);
      this.getAuthenticationList();
    }
  },
  mounted() {
    this.initData();
  }
};
</script>

<style lang="scss" scoped>
.djsAuthentication {
  .content {
    height: calc(100vh - 46px);
    overflow-x: hidden;
    overflow-y: scroll;
    background: #f1f3f5;
  }
  .authenticationHeader {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: #fff;
    margin: 14px 12px;
    border-radius: 15px;
    padding: 20px 5px 10px 5px;
    .leftArrow,
    .rightArrow {
      font-size: 22px;
      i {
        color: #666;
      }
    }
    .medalName {
      text-align: center;
      font-size: 14px;
      color: #333;
      font-weight: bold;
      .medalImg {
        height: 40px;
      }
      .authName {
        padding: 5px 0;
      }
    }
    .eeeArrow {
      color: #eee !important;
      cursor: not-allowed;
    }
  }
  .authenticationBanner,
  .authenticationProfile {
    background-color: #fff;
    margin: 14px 12px;
    border-radius: 15px;
    padding: 20px 5px 10px 5px;
    .bannerHeader,
    .profileHeader {
      text-align: center;
      padding-bottom: 10px;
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
        transform: translate(-140%, 12px);
      }
      .rightLine {
        position: absolute;
        right: 0;
        transform: translate(140%, 12px);
      }
      .bannerName,
      .profileName {
        color: #333;
        font-size: 18px;
        font-weight: bold;
      }
    }
    .bannerImg {
      width: 100%;
      height: 50vh;
      object-fit: contain;
      vertical-align: unset;
    }
    .authProfile >>> p {
      margin: 5px 0;
    }
  }
  .zhanwei {
    height: 20px;
  }
  .vanBanner {
    padding-bottom: 30px;
    ::v-deep .van-swipe__indicator {
      width: 12px;
      height: 3px;
      background-color: #d8d8d8;
      border-radius: 2px;
    }
    ::v-deep .van-swipe__indicator--active {
      background-color: #ff903d;
    }
  }
}
.fullBannerImg {
  width: 100%;
  height: 80vh;
  object-fit: contain;
  vertical-align: unset;
}
</style>
